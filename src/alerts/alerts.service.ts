import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { AlertStatus, MetricType, Role, Severity } from '../common/enums.js';
import { TypeOrmCrudService } from '../common/typeorm-crud.service.js';
import { Alert } from '../entities/alert.entity.js';
import { AlertRule } from '../entities/alert-rule.entity.js';
import { Metric } from '../entities/metric.entity.js';
import { User } from '../entities/user.entity.js';
import { MailService } from '../mail/mail.service.js';
import { ServersService } from '../servers/servers.service.js';
import { CreateAlertDto, CreateAlertRuleDto } from './alerts.dto.js';

@Injectable()
export class AlertRulesService extends TypeOrmCrudService<AlertRule> {
  protected readonly searchFields = ['name'];

  constructor(
    @InjectRepository(AlertRule) repo: Repository<AlertRule>,
    private readonly servers: ServersService,
  ) {
    super(repo);
  }

  async add(dto: CreateAlertRuleDto) {
    if (dto.serverId) await this.servers.findOne(dto.serverId);
    return this.create({ enabled: true, ...dto });
  }
}

@Injectable()
export class AlertsService extends TypeOrmCrudService<Alert> {
  protected readonly searchFields = ['message'];

  constructor(
    @InjectRepository(Alert) repo: Repository<Alert>,
    @InjectRepository(AlertRule) private readonly rules: Repository<AlertRule>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly servers: ServersService,
    private readonly mail: MailService,
  ) {
    super(repo);
  }

  async add(dto: CreateAlertDto) {
    await this.servers.findOne(dto.serverId);
    const alert = await this.create({ status: AlertStatus.OPEN, ...dto });
    void this.notify(alert); // envoi du mail sans bloquer la réponse
    return alert;
  }

  /** Envoie un mail aux utilisateurs ADMIN et DEVOPS. */
  private async notify(alert: Alert): Promise<void> {
    const server = await this.servers.findOne(alert.serverId);
    const recipients = (await this.users.find({ where: { role: In([Role.ADMIN, Role.DEVOPS]) } })).map((u) => u.email);
    await this.mail.sendAlert(recipients, {
      severity: alert.severity,
      message: alert.message,
      serverName: server.name,
      serverIp: server.ipAddress,
      createdAt: alert.createdAt,
    });
  }

  /**
   * Compare une mesure aux règles actives (celles du serveur + les règles globales).
   * Crée une alerte (et envoie un mail) si un seuil est dépassé, sauf si une alerte
   * non résolue existe déjà pour la même règle et le même serveur.
   */
  async evaluateMetric(metric: Metric): Promise<void> {
    const rules = await this.rules.find({
      where: [
        { enabled: true, serverId: metric.serverId },
        { enabled: true, serverId: IsNull() },
      ],
    });
    for (const rule of rules) {
      const value = rule.metric === MetricType.CPU ? metric.cpuUsage : metric.ramUsage;
      if (value <= rule.threshold) continue;
      const alreadyOpen = await this.repo.existsBy({
        ruleId: rule.id,
        serverId: metric.serverId,
        status: In([AlertStatus.OPEN, AlertStatus.ACKNOWLEDGED]),
      });
      if (alreadyOpen) continue;
      const alert = await this.create({
        status: AlertStatus.OPEN,
        ruleId: rule.id,
        serverId: metric.serverId,
        severity: rule.severity,
        message: `${rule.name} : ${rule.metric} à ${value}% (seuil ${rule.threshold}%)`,
      });
      void this.notify(alert);
    }
  }

  acknowledge(id: string) {
    return this.update(id, { status: AlertStatus.ACKNOWLEDGED });
  }

  resolve(id: string) {
    return this.update(id, { status: AlertStatus.RESOLVED, resolvedAt: new Date() });
  }

  /** Nombre d'alertes ouvertes par gravité (utilisé par le dashboard). */
  async openBySeverity(): Promise<Record<Severity, number>> {
    const rows = await this.repo
      .createQueryBuilder('a')
      .select('a.severity', 'severity')
      .addSelect('COUNT(*)', 'count')
      .where('a.status = :status', { status: AlertStatus.OPEN })
      .groupBy('a.severity')
      .getRawMany<{ severity: Severity; count: string }>();
    const result = Object.fromEntries(Object.values(Severity).map((s) => [s, 0])) as Record<Severity, number>;
    for (const r of rows) result[r.severity] = Number(r.count);
    return result;
  }
}

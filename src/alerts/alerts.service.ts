import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlertStatus, Severity } from '../common/enums.js';
import { TypeOrmCrudService } from '../common/typeorm-crud.service.js';
import { Alert } from '../entities/alert.entity.js';
import { AlertRule } from '../entities/alert-rule.entity.js';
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
    private readonly servers: ServersService,
  ) {
    super(repo);
  }

  async add(dto: CreateAlertDto) {
    await this.servers.findOne(dto.serverId);
    return this.create({ status: AlertStatus.OPEN, ...dto });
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

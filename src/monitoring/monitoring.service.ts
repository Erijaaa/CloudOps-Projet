import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TypeOrmCrudService } from '../common/typeorm-crud.service.js';
import { Metric } from '../entities/metric.entity.js';
import { AlertsService } from '../alerts/alerts.service.js';
import { ServersService } from '../servers/servers.service.js';
import { CreateMetricDto, UptimeResponseDto } from './monitoring.dto.js';

@Injectable()
export class MonitoringService extends TypeOrmCrudService<Metric> {
  protected readonly searchFields = [];
  private readonly logger = new Logger(MonitoringService.name);

  constructor(
    @InjectRepository(Metric) repo: Repository<Metric>,
    private readonly servers: ServersService,
    private readonly alerts: AlertsService,
  ) {
    super(repo);
  }

  async record(serverId: string, dto: CreateMetricDto) {
    await this.servers.findOne(serverId);
    const metric = await this.create({ available: true, ...dto }, { serverId });
    try {
      await this.alerts.evaluateMetric(metric); // déclenche alertes + mails si un seuil est dépassé
    } catch (err) {
      this.logger.warn(`Évaluation des règles d'alerte impossible : ${(err as Error).message}`);
    }
    return metric;
  }

  async history(serverId: string, limit = 50) {
    await this.servers.findOne(serverId);
    return this.repo.find({ where: { serverId }, order: { createdAt: 'DESC' }, take: limit });
  }

  async uptime(serverId: string): Promise<UptimeResponseDto> {
    await this.servers.findOne(serverId);
    const samples = await this.repo.countBy({ serverId });
    const up = await this.repo.countBy({ serverId, available: true });
    return { serverId, samples, uptimePercent: samples ? +((up / samples) * 100).toFixed(2) : 0 };
  }

  /** Moyennes CPU / RAM sur toutes les mesures (utilisé par le dashboard). */
  async averages() {
    const row = await this.repo
      .createQueryBuilder('m')
      .select('AVG(m.cpuUsage)', 'cpu')
      .addSelect('AVG(m.ramUsage)', 'ram')
      .getRawOne<{ cpu: string | null; ram: string | null }>();
    return { avgCpu: +Number(row?.cpu ?? 0).toFixed(1), avgRam: +Number(row?.ram ?? 0).toFixed(1) };
  }
}

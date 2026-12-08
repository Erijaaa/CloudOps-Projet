import { Injectable } from '@nestjs/common';
import { ServerStatus } from '../common/enums.js';
import { AlertsService } from '../alerts/alerts.service.js';
import { ApplicationsService } from '../applications/applications.service.js';
import { MonitoringService } from '../monitoring/monitoring.service.js';
import { ProjectsService } from '../projects/projects.service.js';
import { ServersService } from '../servers/servers.service.js';
import { DashboardSummaryDto } from './dashboard.dto.js';

@Injectable()
export class DashboardService {
  constructor(
    private readonly projects: ProjectsService,
    private readonly servers: ServersService,
    private readonly apps: ApplicationsService,
    private readonly alerts: AlertsService,
    private readonly monitoring: MonitoringService,
  ) {}

  async summary(): Promise<DashboardSummaryDto> {
    const [totalProjects, totalServers, onlineServers, totalApplications, alertsBySeverity, averages] =
      await Promise.all([
        this.projects.count(),
        this.servers.count(),
        this.servers.count({ status: ServerStatus.ONLINE }),
        this.apps.count(),
        this.alerts.openBySeverity(),
        this.monitoring.averages(),
      ]);

    return {
      totalProjects,
      totalServers,
      onlineServers,
      totalApplications,
      openAlerts: Object.values(alertsBySeverity).reduce((sum, n) => sum + n, 0),
      alertsBySeverity,
      ...averages,
    };
  }
}

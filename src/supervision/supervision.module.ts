import { Body, Controller, Delete, Get, Injectable, Module, OnModuleDestroy, OnModuleInit, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags, PartialType } from '@nestjs/swagger';
import { IsEnum, IsInt, Max, Min } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service.js';
import { Roles } from '../auth/decorators.js';
import { MetricType, Severity } from '../generated/prisma/enums.js';

class CreateRuleDto {
  @ApiProperty({ enum: MetricType }) @IsEnum(MetricType) metric!: MetricType;
  @ApiProperty({ example: 80 }) @IsInt() @Min(1) @Max(100) threshold!: number;
  @ApiProperty({ enum: Severity }) @IsEnum(Severity) severity!: Severity;
  @ApiProperty() @IsInt() serverId!: number;
}

class RulePatch extends PartialType(CreateRuleDto) {}

@Injectable()
export class SupervisionService implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;
  constructor(readonly db: PrismaService) {}

  onModuleInit() {
    this.timer = setInterval(() => void this.simulate().catch(console.error), 30_000);
  }
  onModuleDestroy() { clearInterval(this.timer); }

  async simulate() {
    const servers = await this.db.server.findMany({
      include: { alertRules: { where: { enabled: true } } },
    });
    for (const s of servers) {
      if (s.status !== 'ONLINE') {
        await this.db.metric.create({ data: { serverId: s.id, cpuUsage: 0, ramUsage: 0, available: false } });
        continue;
      }
      const usage = { CPU: Math.round(Math.random() * 100), RAM: Math.round(Math.random() * 100) };
      await this.db.metric.create({ data: { serverId: s.id, cpuUsage: usage.CPU, ramUsage: usage.RAM } });
      for (const r of s.alertRules) {
        if (usage[r.metric] <= r.threshold) continue;
        const open = await this.db.alert.findFirst({ where: { ruleId: r.id, status: { not: 'RESOLVED' } } });
        if (!open) await this.db.alert.create({ data: {
          serverId: s.id, ruleId: r.id, severity: r.severity,
          message: `${r.metric} à ${usage[r.metric]}% sur ${s.name}`,
        } });
      }
    }
  }

  async summary() {
    const [projects, servers, online, applications, openAlerts, avg] = await Promise.all([
      this.db.project.count(), this.db.server.count(),
      this.db.server.count({ where: { status: 'ONLINE' } }), this.db.application.count(),
      this.db.alert.count({ where: { status: 'OPEN' } }),
      this.db.metric.aggregate({ where: { available: true }, _avg: { cpuUsage: true, ramUsage: true } }),
    ]);
    return { projects, servers, online, applications, openAlerts, avgCpu: avg._avg.cpuUsage ?? 0, avgRam: avg._avg.ramUsage ?? 0 };
  }
}

@ApiTags('Supervision')
@ApiBearerAuth('access-token')
@Controller()
class SupervisionController {
  constructor(private s: SupervisionService) {}

  @Get('servers/:id/metrics')
  metrics(@Param('id', ParseIntPipe) serverId: number) {
    return this.s.db.metric.findMany({ where: { serverId }, orderBy: { recordedAt: 'desc' }, take: 50 });
  }
  @Get('servers/:id/uptime')
  async uptime(@Param('id', ParseIntPipe) serverId: number) {
    const [samples, up] = await Promise.all([
      this.s.db.metric.count({ where: { serverId } }),
      this.s.db.metric.count({ where: { serverId, available: true } }),
    ]);
    return { samples, uptime: samples ? Math.round((up / samples) * 1000) / 10 : null };
  }
  @Get('alert-rules') rules() { return this.s.db.alertRule.findMany(); }
  @Roles('ADMIN', 'DEVOPS') @Post('alert-rules')
  addRule(@Body() data: CreateRuleDto) { return this.s.db.alertRule.create({ data }); }
  @Roles('ADMIN', 'DEVOPS') @Patch('alert-rules/:id')
  editRule(@Param('id', ParseIntPipe) id: number, @Body() data: RulePatch) { return this.s.db.alertRule.update({ where: { id }, data }); }
  @Roles('ADMIN') @Delete('alert-rules/:id')
  removeRule(@Param('id', ParseIntPipe) id: number) { return this.s.db.alertRule.delete({ where: { id } }); }
  @Get('alerts') alerts() { return this.s.db.alert.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }); }
  @Roles('ADMIN', 'DEVOPS') @Patch('alerts/:id/resolve')
  resolve(@Param('id', ParseIntPipe) id: number) {
    return this.s.db.alert.update({ where: { id }, data: { status: 'RESOLVED', resolvedAt: new Date() } });
  }
  @Get('dashboard/summary') summary() { return this.s.summary(); }
}

@Module({ controllers: [SupervisionController], providers: [SupervisionService] })
export class SupervisionModule {}

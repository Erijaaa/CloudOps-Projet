import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alert } from '../entities/alert.entity.js';
import { AlertRule } from '../entities/alert-rule.entity.js';
import { User } from '../entities/user.entity.js';
import { MailModule } from '../mail/mail.module.js';
import { ServersModule } from '../servers/servers.module.js';
import { AlertRulesController, AlertsController } from './alerts.controller.js';
import { AlertRulesService, AlertsService } from './alerts.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Alert, AlertRule, User]), ServersModule, MailModule],
  controllers: [AlertRulesController, AlertsController],
  providers: [AlertRulesService, AlertsService],
  exports: [AlertRulesService, AlertsService],
})
export class AlertsModule {}

import type { Relation } from 'typeorm';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { AlertStatus, Severity } from '../common/enums.js';
import { AlertRule } from './alert-rule.entity.js';
import { Server } from './server.entity.js';

@Entity('alerts')
export class Alert {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid', nullable: true }) ruleId?: string;
  @Column() serverId: string;
  @Column({ type: 'enum', enum: Severity }) severity: Severity;
  @Column() message: string;
  @Column({ type: 'enum', enum: AlertStatus, default: AlertStatus.OPEN }) status: AlertStatus;
  @ManyToOne(() => AlertRule, { nullable: true, onDelete: 'SET NULL' }) @JoinColumn({ name: 'ruleId' }) rule?: Relation<AlertRule>;
  @ManyToOne(() => Server, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'serverId' }) server: Relation<Server>;
  @CreateDateColumn() createdAt: Date;
  @Column({ type: 'timestamptz', nullable: true }) resolvedAt?: Date;
}

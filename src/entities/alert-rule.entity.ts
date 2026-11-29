import type { Relation } from 'typeorm';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { MetricType, Severity } from '../common/enums.js';
import { Server } from './server.entity.js';

@Entity('alert_rules')
export class AlertRule {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  @Column({ type: 'enum', enum: MetricType }) metric: MetricType;
  @Column('float') threshold: number;
  @Column({ type: 'enum', enum: Severity }) severity: Severity;
  @Column({ type: 'uuid', nullable: true }) serverId?: string;
  @ManyToOne(() => Server, { nullable: true, onDelete: 'CASCADE' }) @JoinColumn({ name: 'serverId' }) server?: Relation<Server>;
  @Column({ default: true }) enabled: boolean;
  @CreateDateColumn() createdAt: Date;
}

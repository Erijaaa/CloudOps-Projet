import type { Relation } from 'typeorm';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { AppStatus, Environment } from '../common/enums.js';
import { Server } from './server.entity.js';

@Entity('applications')
export class Application {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  @Column() version: string;
  @Column({ type: 'enum', enum: Environment }) environment: Environment;
  @Column({ type: 'enum', enum: AppStatus, default: AppStatus.RUNNING }) status: AppStatus;
  @Column() serverId: string;
  @ManyToOne(() => Server, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'serverId' }) server: Relation<Server>;
  @CreateDateColumn() createdAt: Date;
}

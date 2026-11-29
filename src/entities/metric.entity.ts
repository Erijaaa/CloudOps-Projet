import type { Relation } from 'typeorm';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Server } from './server.entity.js';

@Entity('metrics')
export class Metric {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() serverId: string;
  @Column('float') cpuUsage: number;
  @Column('float') ramUsage: number;
  @Column({ default: true }) available: boolean;
  @ManyToOne(() => Server, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'serverId' }) server: Relation<Server>;
  @CreateDateColumn() createdAt: Date;
}

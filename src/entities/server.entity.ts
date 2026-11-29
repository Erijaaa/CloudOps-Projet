import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ServerStatus } from '../common/enums.js';

@Entity('servers')
export class Server {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  @Column() provider: string;
  @Column() region: string;
  @Column('int') cpuCores: number;
  @Column('int') ramGb: number;
  @Column('int') storageGb: number;
  @Column() ipAddress: string;
  @Column({ type: 'enum', enum: ServerStatus, default: ServerStatus.ONLINE }) status: ServerStatus;
  @CreateDateColumn() createdAt: Date;
}

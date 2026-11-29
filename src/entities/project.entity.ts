import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Environment } from '../common/enums.js';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  @Column({ type: 'varchar', nullable: true }) description?: string;
  @Column({ type: 'enum', enum: Environment }) environment: Environment;
  @CreateDateColumn() createdAt: Date;
}

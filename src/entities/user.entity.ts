import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Role } from '../common/enums.js';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) email: string;
  @Column() fullName: string;
  @Column({ select: false }) passwordHash: string;
  @Column({ type: 'enum', enum: Role, default: Role.VIEWER }) role: Role;
  @CreateDateColumn() createdAt: Date;
}

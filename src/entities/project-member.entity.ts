import type { Relation } from 'typeorm';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { MemberRole } from '../common/enums.js';
import { Project } from './project.entity.js';
import { User } from './user.entity.js';

@Entity('project_members')
@Unique(['projectId', 'userId'])
export class ProjectMember {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() projectId: string;
  @Column() userId: string;
  @Column({ type: 'enum', enum: MemberRole, default: MemberRole.MEMBER }) memberRole: MemberRole;
  @ManyToOne(() => Project, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'projectId' }) project: Relation<Project>;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'userId' }) user: Relation<User>;
  @CreateDateColumn() createdAt: Date;
}

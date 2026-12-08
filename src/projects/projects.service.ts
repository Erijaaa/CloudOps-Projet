import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MemberRole } from '../common/enums.js';
import { TypeOrmCrudService } from '../common/typeorm-crud.service.js';
import { Project } from '../entities/project.entity.js';
import { ProjectMember } from '../entities/project-member.entity.js';
import { User } from '../entities/user.entity.js';
import { AddMemberDto } from './projects.dto.js';

@Injectable()
export class ProjectsService extends TypeOrmCrudService<Project> {
  protected readonly searchFields = ['name', 'description'];

  constructor(
    @InjectRepository(Project) repo: Repository<Project>,
    @InjectRepository(ProjectMember) private readonly members: Repository<ProjectMember>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {
    super(repo);
  }

  async addMember(projectId: string, dto: AddMemberDto) {
    await this.findOne(projectId);
    if (!(await this.users.existsBy({ id: dto.userId }))) {
      throw new NotFoundException(`Utilisateur ${dto.userId} introuvable`);
    }
    if (await this.members.existsBy({ projectId, userId: dto.userId })) {
      throw new ConflictException('Utilisateur déjà affecté à ce projet');
    }
    return this.members.save(
      this.members.create({ projectId, userId: dto.userId, memberRole: dto.memberRole ?? MemberRole.MEMBER }),
    );
  }

  async listMembers(projectId: string) {
    await this.findOne(projectId);
    return this.members.find({ where: { projectId }, order: { createdAt: 'ASC' } });
  }

  async removeMember(projectId: string, userId: string) {
    await this.findOne(projectId);
    await this.members.delete({ projectId, userId });
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppStatus } from '../common/enums.js';
import { TypeOrmCrudService } from '../common/typeorm-crud.service.js';
import { Application } from '../entities/application.entity.js';
import { ServersService } from '../servers/servers.service.js';
import { CreateApplicationDto, UpdateApplicationDto } from './applications.dto.js';

@Injectable()
export class ApplicationsService extends TypeOrmCrudService<Application> {
  protected readonly searchFields = ['name', 'version'];

  constructor(
    @InjectRepository(Application) repo: Repository<Application>,
    private readonly servers: ServersService,
  ) {
    super(repo);
  }

  async add(dto: CreateApplicationDto) {
    await this.servers.findOne(dto.serverId);
    return this.create({ status: AppStatus.RUNNING, ...dto });
  }

  async edit(id: string, dto: UpdateApplicationDto) {
    if (dto.serverId) await this.servers.findOne(dto.serverId);
    return this.update(id, dto);
  }
}

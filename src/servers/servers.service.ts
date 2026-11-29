import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ServerStatus } from '../common/enums.js';
import { TypeOrmCrudService } from '../common/typeorm-crud.service.js';
import { Server } from '../entities/server.entity.js';
import { CreateServerDto } from './servers.dto.js';

@Injectable()
export class ServersService extends TypeOrmCrudService<Server> {
  protected readonly searchFields = ['name', 'provider', 'region', 'ipAddress'];

  constructor(@InjectRepository(Server) repo: Repository<Server>) {
    super(repo);
  }

  add(dto: CreateServerDto) {
    return this.create({ status: ServerStatus.ONLINE, ...dto });
  }
}

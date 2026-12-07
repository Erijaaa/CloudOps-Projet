import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TypeOrmCrudService } from '../common/typeorm-crud.service.js';
import { User } from '../entities/user.entity.js';

@Injectable()
export class UsersService extends TypeOrmCrudService<User> {
  protected readonly searchFields = ['email', 'fullName'];

  constructor(@InjectRepository(User) repo: Repository<User>) {
    super(repo);
  }
}

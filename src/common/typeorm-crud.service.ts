import { NotFoundException } from '@nestjs/common';
import { DeepPartial, FindOptionsOrder, FindOptionsWhere, ILike, ObjectLiteral, Repository } from 'typeorm';
import { PaginationQueryDto } from './dto/common.dto.js';

export abstract class TypeOrmCrudService<T extends ObjectLiteral & { id: string }> {
  protected abstract readonly searchFields: string[];
  constructor(protected readonly repo: Repository<T>) {}

  all(): Promise<T[]> {
    return this.repo.find();
  }

  count(where: FindOptionsWhere<T> = {}): Promise<number> {
    return this.repo.countBy(where);
  }

  async findAll(query: PaginationQueryDto, where: FindOptionsWhere<T> = {}) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const search = query.search?.trim();
    const conditions =
      search && this.searchFields.length
        ? this.searchFields.map((f) => ({ ...where, [f]: ILike(`%${search}%`) }) as FindOptionsWhere<T>)
        : where;
    const [data, total] = await this.repo.findAndCount({
      where: conditions,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' } as unknown as FindOptionsOrder<T>,
    });
    return { data, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  }

  async findOne(id: string): Promise<T> {
    const item = await this.repo.findOneBy({ id } as FindOptionsWhere<T>);
    if (!item) throw new NotFoundException(`Ressource ${id} introuvable`);
    return item;
  }

  create(dto: object, extra: object = {}): Promise<T> {
    return this.repo.save(this.repo.create({ ...dto, ...extra } as DeepPartial<T>));
  }

  async update(id: string, dto: object): Promise<T> {
    return this.repo.save(Object.assign(await this.findOne(id), dto));
  }

  async remove(id: string): Promise<void> {
    await this.repo.remove(await this.findOne(id));
  }
}

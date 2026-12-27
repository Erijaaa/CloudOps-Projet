import 'reflect-metadata';
import { Body, Controller, Delete, Get, Module, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags, PartialType } from '@nestjs/swagger';
import { IsEnum, IsInt, IsIP, IsOptional, IsString, Min } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service.js';
import { Roles } from '../auth/decorators.js';
import { AppStatus, Environment, Role, ServerStatus } from '../generated/prisma/enums.js';

const Text = () => (t: object, k: string) => { ApiProperty()(t, k); IsString()(t, k); };
const Int = () => (t: object, k: string) => { ApiProperty()(t, k); IsInt()(t, k); Min(1)(t, k); };
const Choice = (e: object) => (t: object, k: string) => { ApiProperty({ enum: e, required: false })(t, k); IsOptional()(t, k); IsEnum(e)(t, k); };

class ProjectDto {
  @Text() name!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
  @Choice(Environment) environment?: Environment;
}
class ServerDto {
  @Text() name!: string;
  @Text() provider!: string;
  @Text() region!: string;
  @Int() cpu!: number;
  @Int() ram!: number;
  @Int() storage!: number;
  @ApiProperty() @IsIP() ip!: string;
  @Choice(ServerStatus) status?: ServerStatus;
  @ApiProperty({ required: false }) @IsOptional() @IsInt() projectId?: number;
}
class AppDto {
  @Text() name!: string;
  @Text() version!: string;
  @Int() serverId!: number;
  @Choice(Environment) environment?: Environment;
  @Choice(AppStatus) status?: AppStatus;
}
class ProjectPatch extends PartialType(ProjectDto) {}
class ServerPatch extends PartialType(ServerDto) {}
class AppPatch extends PartialType(AppDto) {}
class RoleDto { @ApiProperty({ enum: Role }) @IsEnum(Role) role!: Role; }
class MemberDto { @Int() userId!: number; }

const page = (p = '1', search = '') => ({
  skip: (Math.max(1, Number(p) || 1) - 1) * 20,
  take: 20,
  where: { name: { contains: search, mode: 'insensitive' as const } },
  orderBy: { id: 'desc' as const },
});

function crud(path: string, model: 'project' | 'server' | 'application', Create: any, Update: any) {
  @ApiTags(path) @ApiBearerAuth('access-token') @Controller(path)
  class Crud {
    constructor(readonly db: PrismaService) {}
    @Get() list(@Query('page') p?: string, @Query('search') s?: string) { return (this.db[model] as any).findMany(page(p, s)); }
    @Get(':id') one(@Param('id', ParseIntPipe) id: number) { return (this.db[model] as any).findUniqueOrThrow({ where: { id } }); }
    @Roles('ADMIN', 'DEVOPS') @Post() add(@Body() data: any) { return (this.db[model] as any).create({ data }); }
    @Roles('ADMIN', 'DEVOPS') @Patch(':id') edit(@Param('id', ParseIntPipe) id: number, @Body() data: any) { return (this.db[model] as any).update({ where: { id }, data }); }
    @Roles('ADMIN') @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return (this.db[model] as any).delete({ where: { id } }); }
  }
  // Les types sont posés ici pour que ValidationPipe valide chaque DTO
  Reflect.defineMetadata('design:paramtypes', [Create], Crud.prototype, 'add');
  Reflect.defineMetadata('design:paramtypes', [Number, Update], Crud.prototype, 'edit');
  Reflect.defineMetadata('design:paramtypes', [PrismaService], Crud);
  return Crud;
}

@ApiTags('users') @ApiBearerAuth('access-token') @Controller()
class TeamController {
  constructor(private db: PrismaService) {}
  @Roles('ADMIN') @Get('users') users() { return this.db.user.findMany({ omit: { password: true } }); }
  @Roles('ADMIN') @Patch('users/:id/role') role(@Param('id', ParseIntPipe) id: number, @Body() data: RoleDto) {
    return this.db.user.update({ where: { id }, data, omit: { password: true } });
  }
  @Get('projects/:id/members') members(@Param('id', ParseIntPipe) projectId: number) {
    return this.db.projectMember.findMany({ where: { projectId }, include: { user: { omit: { password: true } } } });
  }
  @Roles('ADMIN') @Post('projects/:id/members') join(@Param('id', ParseIntPipe) projectId: number, @Body() dto: MemberDto) {
    return this.db.projectMember.create({ data: { projectId, userId: dto.userId } });
  }
}

@Module({
  controllers: [
    crud('projects', 'project', ProjectDto, ProjectPatch),
    crud('servers', 'server', ServerDto, ServerPatch),
    crud('applications', 'application', AppDto, AppPatch),
    TeamController,
  ],
})
export class ApiModule {}

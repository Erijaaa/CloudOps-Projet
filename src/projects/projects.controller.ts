import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../common/enums.js';
import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiConflictResponse, ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiInvalidInput, ApiNotFound, ApiPaginatedResponse, ApiProtected } from '../common/api-docs.js';
import { ErrorResponseDto } from '../common/dto/common.dto.js';
import {
  AddMemberDto, CreateProjectDto, ProjectMemberResponseDto, ProjectQueryDto,
  ProjectResponseDto, UpdateProjectDto,
} from './projects.dto.js';
import { ProjectsService } from './projects.service.js';

@ApiTags('Projects')
@ApiProtected()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: 'Lister les projets (pagination, recherche, filtre environnement)' })
  @ApiPaginatedResponse(ProjectResponseDto)
  findAll(@Query() q: ProjectQueryDto) {
    return this.projects.findAll(q, { ...(q.environment && { environment: q.environment }) });
  }

  @Post()
  @ApiOperation({ summary: 'Créer un projet (Admin / DevOps)' })
  @Roles(Role.ADMIN, Role.DEVOPS)
  @ApiCreatedResponse({ type: ProjectResponseDto })
  @ApiInvalidInput()
  create(@Body() dto: CreateProjectDto) {
    return this.projects.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Détail d’un projet' })
  @ApiOkResponse({ type: ProjectResponseDto })
  @ApiNotFound()
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.projects.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier un projet (Admin / DevOps)' })
  @Roles(Role.ADMIN, Role.DEVOPS)
  @ApiOkResponse({ type: ProjectResponseDto })
  @ApiInvalidInput()
  @ApiNotFound()
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateProjectDto) {
    return this.projects.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Supprimer un projet (Admin)' })
  @Roles(Role.ADMIN)
  @ApiNoContentResponse({ description: 'Projet supprimé' })
  @ApiNotFound()
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.projects.remove(id);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Lister les membres de l’équipe du projet' })
  @ApiOkResponse({ type: [ProjectMemberResponseDto] })
  @ApiNotFound()
  listMembers(@Param('id', ParseUUIDPipe) id: string) {
    return this.projects.listMembers(id);
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Post(':id/members')
  @ApiOperation({ summary: 'Affecter un utilisateur au projet' })
  @ApiCreatedResponse({ type: ProjectMemberResponseDto })
  @ApiConflictResponse({ description: 'Déjà affecté', type: ErrorResponseDto })
  @ApiInvalidInput()
  @ApiNotFound()
  addMember(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AddMemberDto) {
    return this.projects.addMember(id, dto);
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Delete(':id/members/:userId')
  @HttpCode(204)
  @ApiOperation({ summary: 'Retirer un utilisateur du projet' })
  @ApiNoContentResponse({ description: 'Membre retiré' })
  @ApiNotFound()
  removeMember(@Param('id', ParseUUIDPipe) id: string, @Param('userId', ParseUUIDPipe) userId: string) {
    return this.projects.removeMember(id, userId);
  }
}

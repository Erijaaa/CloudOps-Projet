import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../common/enums.js';
import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiInvalidInput, ApiNotFound, ApiPaginatedResponse, ApiProtected } from '../common/api-docs.js';
import { ApplicationQueryDto, ApplicationResponseDto, CreateApplicationDto, UpdateApplicationDto } from './applications.dto.js';
import { ApplicationsService } from './applications.service.js';

@ApiTags('Applications')
@ApiProtected()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly apps: ApplicationsService) {}

  @Get()
  @ApiOperation({ summary: 'Lister les applications (filtres serveur / statut / environnement)' })
  @ApiPaginatedResponse(ApplicationResponseDto)
  findAll(@Query() q: ApplicationQueryDto) {
    return this.apps.findAll(q, {
      ...(q.serverId && { serverId: q.serverId }),
      ...(q.status && { status: q.status }),
      ...(q.environment && { environment: q.environment }),
    });
  }

  @Post()
  @ApiOperation({ summary: 'Déclarer une application sur un serveur (Admin / DevOps)' })
  @Roles(Role.ADMIN, Role.DEVOPS)
  @ApiCreatedResponse({ type: ApplicationResponseDto })
  @ApiInvalidInput()
  @ApiNotFound()
  create(@Body() dto: CreateApplicationDto) {
    return this.apps.add(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Détail d’une application' })
  @ApiOkResponse({ type: ApplicationResponseDto })
  @ApiNotFound()
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.apps.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier version / statut / environnement (Admin / DevOps)' })
  @Roles(Role.ADMIN, Role.DEVOPS)
  @ApiOkResponse({ type: ApplicationResponseDto })
  @ApiInvalidInput()
  @ApiNotFound()
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateApplicationDto) {
    return this.apps.edit(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Supprimer une application (Admin)' })
  @Roles(Role.ADMIN)
  @ApiNoContentResponse({ description: 'Application supprimée' })
  @ApiNotFound()
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.apps.remove(id);
  }
}

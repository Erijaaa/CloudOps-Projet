import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../common/enums.js';
import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiInvalidInput, ApiNotFound, ApiPaginatedResponse, ApiProtected } from '../common/api-docs.js';
import { CreateServerDto, ServerQueryDto, ServerResponseDto, UpdateServerDto } from './servers.dto.js';
import { ServersService } from './servers.service.js';

@ApiTags('Servers')
@ApiProtected()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('servers')
export class ServersController {
  constructor(private readonly servers: ServersService) {}

  @Get()
  @ApiOperation({ summary: 'Lister les serveurs (filtres statut / fournisseur, recherche, pagination)' })
  @ApiPaginatedResponse(ServerResponseDto)
  findAll(@Query() q: ServerQueryDto) {
    return this.servers.findAll(q, {
      ...(q.status && { status: q.status }),
      ...(q.provider && { provider: q.provider }),
    });
  }

  @Post()
  @ApiOperation({ summary: 'Ajouter un serveur (Admin / DevOps)' })
  @Roles(Role.ADMIN, Role.DEVOPS)
  @ApiCreatedResponse({ type: ServerResponseDto })
  @ApiInvalidInput()
  create(@Body() dto: CreateServerDto) {
    return this.servers.add(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Détail d’un serveur' })
  @ApiOkResponse({ type: ServerResponseDto })
  @ApiNotFound()
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.servers.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier un serveur (Admin / DevOps)' })
  @Roles(Role.ADMIN, Role.DEVOPS)
  @ApiOkResponse({ type: ServerResponseDto })
  @ApiInvalidInput()
  @ApiNotFound()
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateServerDto) {
    return this.servers.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Supprimer un serveur (Admin)' })
  @Roles(Role.ADMIN)
  @ApiNoContentResponse({ description: 'Serveur supprimé' })
  @ApiNotFound()
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.servers.remove(id);
  }
}

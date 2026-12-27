import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ApiModule } from './api/api.module.js';
import { SupervisionModule } from './supervision/supervision.module.js';

@Module({ imports: [PrismaModule, AuthModule, ApiModule, SupervisionModule] })
export class AppModule {}

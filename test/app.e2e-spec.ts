import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';

describe('Sécurité de l’API (intégration)', () => {
  let app: INestApplication;
  let url: string;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test';
    process.env.DATABASE_URL ??= 'postgresql://x:x@localhost:5432/x';
    const { AppModule } = await import('../src/app.module.js');
    const { PrismaService } = await import('../src/prisma/prisma.service.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService).useValue({ server: { findMany: async () => [] } })
      .compile();
    app = moduleRef.createNestApplication();
    await app.listen(0);
    url = (await app.getUrl()).replace('[::1]', 'localhost');
  });
  afterAll(() => app.close());

  const call = (method: string, role?: string) => fetch(`${url}/servers/1`, {
    method,
    headers: role ? { Authorization: `Bearer ${new JwtService({ secret: 'test' }).sign({ sub: 1, role })}` } : {},
  });

  it('refuse une requête sans token (401)', async () => {
    expect((await call('GET')).status).toBe(401);
  });

  it('interdit la suppression à un Viewer (403)', async () => {
    expect((await call('DELETE', 'VIEWER')).status).toBe(403);
  });
});

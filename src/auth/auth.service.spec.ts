import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { AuthService } from './auth.service.js';

const jwt = new JwtService({ secret: 'test' });

describe('AuthService', () => {
  const user = { id: 1, email: 'a@b.tn', name: 'A', role: 'ADMIN', password: bcrypt.hashSync('Secret123', 4) };
  const prisma = { user: { findUnique: vi.fn().mockResolvedValue(user) } };
  const service = new AuthService(prisma as any, jwt);

  it('retourne un token avec le bon mot de passe', async () => {
    const res = await service.login({ email: user.email, password: 'Secret123' });
    expect(res.access_token).toBeDefined();
    expect(res.user.role).toBe('ADMIN');
  });

  it('refuse un mauvais mot de passe', async () => {
    await expect(service.login({ email: user.email, password: 'faux' })).rejects.toThrow('Identifiants incorrects');
  });

  it('refuse un email déjà utilisé', async () => {
    await expect(service.register({ email: user.email, name: 'A', password: 'Secret123' })).rejects.toThrow('déjà utilisé');
  });
});

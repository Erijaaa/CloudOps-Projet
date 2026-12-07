import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Role } from '../common/enums.js';
import { User } from '../entities/user.entity.js';
import { LoginDto, RegisterDto } from './auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  private async toToken(user: User) {
    const { passwordHash: _omit, ...safe } = user;
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role });
    return { accessToken, user: safe };
  }

  async register(dto: RegisterDto) {
    if (await this.users.existsBy({ email: dto.email })) throw new ConflictException('Email déjà utilisé');
    const role = (await this.users.count()) === 0 ? Role.ADMIN : Role.VIEWER; // 1er inscrit = Admin
    const user = await this.users.save(
      this.users.create({
        email: dto.email,
        fullName: dto.fullName,
        role,
        passwordHash: await bcrypt.hash(dto.password, 10),
      }),
    );
    return this.toToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findOne({
      where: { email: dto.email },
      select: { id: true, email: true, fullName: true, role: true, createdAt: true, passwordHash: true },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Identifiants invalides');
    }
    return this.toToken(user);
  }

  async me(userId: string) {
    const user = await this.users.findOneBy({ id: userId });
    if (!user) throw new UnauthorizedException('Non authentifié');
    return user;
  }
}

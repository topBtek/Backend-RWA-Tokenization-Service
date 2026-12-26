import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { InvestorType, UserRole, UserStatus } from '../../common/enums';
import { Investor, User } from '../../database/entities';
import { LoginDto, RefreshDto, RegisterDto } from './dto/auth.dto';
import { JwtPayload } from './jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Investor) private readonly investors: Repository<Investor>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.users.findOne({ where: { email: dto.email.toLowerCase() } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const role = dto.role ?? UserRole.INVESTOR;
    if (role === UserRole.ADMIN) {
      throw new ConflictException('Admin accounts cannot be self-registered');
    }

    const passwordHash = await bcrypt.hash(
      dto.password,
      this.config.get<number>('auth.bcryptSaltRounds') ?? 12,
    );

    const user = await this.users.save(
      this.users.create({
        email: dto.email.toLowerCase(),
        passwordHash,
        role,
        status: UserStatus.ACTIVE,
        fullName: dto.fullName,
      }),
    );

    if (role === UserRole.INVESTOR) {
      await this.investors.save(
        this.investors.create({
          userId: user.id,
          type: dto.investorType ?? InvestorType.INDIVIDUAL,
          legalName: dto.fullName,
          country: (dto.country ?? 'US').toUpperCase(),
        }),
      );
    }

    return this.issueTokens(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findOne({
      where: { email: dto.email.toLowerCase() },
      relations: ['investor'],
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Account is not active');
    }
    user.lastLoginAt = new Date();
    await this.users.save(user);
    return this.issueTokens(user);
  }

  async refresh(dto: RefreshDto) {
    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(dto.refreshToken, {
        secret: this.config.getOrThrow<string>('jwt.refreshSecret'),
      });
      const user = await this.users.findOne({
        where: { id: payload.sub },
        relations: ['investor'],
      });
      if (!user || user.status !== UserStatus.ACTIVE) {
        throw new UnauthorizedException();
      }
      return this.issueTokens(user);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async issueTokens(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      investorId: user.investor?.id,
    };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.getOrThrow<string>('jwt.accessSecret'),
      expiresIn: this.config.get<string>('jwt.accessExpiresIn') ?? '15m',
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: this.config.getOrThrow<string>('jwt.refreshSecret'),
      expiresIn: this.config.get<string>('jwt.refreshExpiresIn') ?? '7d',
    });
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        investorId: user.investor?.id,
      },
    };
  }
}

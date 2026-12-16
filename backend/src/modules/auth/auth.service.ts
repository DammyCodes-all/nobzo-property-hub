import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import {
  USERS_REPOSITORY,
  type UserRecord,
  type UsersRepository,
} from '../users/users.repository.interface';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRecord['role'];
  createdAt: string;
}

export interface AuthResult {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: PublicUser;
}

const TOKEN_EXPIRES_IN_SECONDS = 3600;

// OWASP-aligned Argon2id parameters for interactive login.
const ARGON2_OPTIONS: argon2.HashOptions = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.usersRepository.findByEmail(email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await argon2.hash(dto.password, ARGON2_OPTIONS);

    let created: UserRecord;
    try {
      // Role is always USER here; it is never read from the request.
      created = await this.usersRepository.create({
        name: dto.name.trim(),
        email,
        passwordHash,
        role: 'USER',
      });
    } catch (error) {
      if (this.isUniqueConstraintError(error)) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }

    return this.issueToken(created);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.usersRepository.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await argon2
      .verify(user.passwordHash, dto.password)
      .catch(() => false);

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.issueToken(user);
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }
    return toPublicUser(user);
  }

  private issueToken(user: UserRecord): AuthResult {
    // Payload contains `sub` only (plus iss/aud/exp added by @nestjs/jwt
    // sign options). Role is read from the database per request.
    const accessToken = this.jwtService.sign({ sub: user.id });
    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: TOKEN_EXPIRES_IN_SECONDS,
      user: toPublicUser(user),
    };
  }

  private isUniqueConstraintError(error: unknown): boolean {
    if (error instanceof Error) {
      return (
        error.message.includes('UNIQUE constraint failed') ||
        error.message.includes('SQLITE_CONSTRAINT')
      );
    }
    return false;
  }
}

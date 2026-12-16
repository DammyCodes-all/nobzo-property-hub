import {
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import type {
  CreateUserData,
  UserRecord,
  UsersRepository,
} from '../users/users.repository.interface';
import { AuthService } from './auth.service';

const ARGON2_OPTIONS: argon2.HashOptions = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

function makeUser(overrides: Partial<UserRecord> = {}): UserRecord {
  return {
    id: 'user-1',
    name: 'Ada Okafor',
    email: 'ada@example.com',
    passwordHash: 'stored-hash',
    role: 'USER',
    createdAt: new Date('2026-12-16T10:00:00.000Z'),
    updatedAt: new Date('2026-12-16T10:00:00.000Z'),
    ...overrides,
  };
}

describe('AuthService', () => {
  let repository: jest.Mocked<UsersRepository>;
  let jwtService: { sign: jest.Mock<string, [Record<string, unknown>]> };
  let service: AuthService;

  beforeEach(() => {
    repository = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
    };
    jwtService = {
      sign: jest.fn().mockReturnValue('signed-token'),
    };
    service = new AuthService(
      repository,
      jwtService as unknown as JwtService,
    );
  });

  describe('register', () => {
    it('creates a USER with a hashed password and returns a token', async () => {
      repository.findByEmail.mockResolvedValue(null);
      repository.create.mockImplementation(async (input: CreateUserData) =>
        makeUser({
          name: input.name,
          email: input.email,
          passwordHash: input.passwordHash,
          role: input.role,
        }),
      );

      const result = await service.register({
        name: ' Ada Okafor ',
        email: ' ADA@Example.com ',
        password: 'correct horse battery staple',
      });

      expect(repository.create).toHaveBeenCalledTimes(1);
      const createArg = repository.create.mock.calls[0][0];
      expect(createArg.role).toBe('USER');
      expect(createArg.email).toBe('ada@example.com');
      expect(createArg.name).toBe('Ada Okafor');
      expect(createArg.passwordHash).not.toBe(
        'correct horse battery staple',
      );
      expect(createArg.passwordHash.startsWith('$argon2id$')).toBe(true);

      expect(result.accessToken).toBe('signed-token');
      expect(result.tokenType).toBe('Bearer');
      expect(result.expiresIn).toBe(3600);
      expect(result.user).toEqual({
        id: 'user-1',
        name: 'Ada Okafor',
        email: 'ada@example.com',
        role: 'USER',
        createdAt: '2026-12-16T10:00:00.000Z',
      });
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(jwtService.sign).toHaveBeenCalledWith({ sub: 'user-1' });
    });

    it('rejects a duplicate email with 409 Conflict', async () => {
      repository.findByEmail.mockResolvedValue(makeUser());

      await expect(
        service.register({
          name: 'Ada Again',
          email: 'ada@example.com',
          password: 'correct horse battery staple',
        }),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('maps a unique-constraint race to 409 Conflict', async () => {
      repository.findByEmail.mockResolvedValue(null);
      repository.create.mockRejectedValue(
        new Error('UNIQUE constraint failed: users.email'),
      );

      await expect(
        service.register({
          name: 'Ada Okafor',
          email: 'ada@example.com',
          password: 'correct horse battery staple',
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('login', () => {
    it('returns a token for valid credentials', async () => {
      const passwordHash = await argon2.hash(
        'correct horse battery staple',
        ARGON2_OPTIONS,
      );
      repository.findByEmail.mockResolvedValue(
        makeUser({ passwordHash }),
      );

      const result = await service.login({
        email: ' ADA@example.com',
        password: 'correct horse battery staple',
      });

      expect(result.accessToken).toBe('signed-token');
      expect(result.user.email).toBe('ada@example.com');
      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('rejects a wrong password with the generic 401 message', async () => {
      const passwordHash = await argon2.hash(
        'correct horse battery staple',
        ARGON2_OPTIONS,
      );
      repository.findByEmail.mockResolvedValue(
        makeUser({ passwordHash }),
      );

      await expect(
        service.login({
          email: 'ada@example.com',
          password: 'wrong password value',
        }),
      ).rejects.toThrow(
        new UnauthorizedException('Invalid email or password'),
      );
    });

    it('rejects an unknown email with the same generic message', async () => {
      repository.findByEmail.mockResolvedValue(null);

      await expect(
        service.login({
          email: 'nobody@example.com',
          password: 'whatever password',
        }),
      ).rejects.toThrow(
        new UnauthorizedException('Invalid email or password'),
      );
      expect(jwtService.sign).not.toHaveBeenCalled();
    });
  });

  describe('me', () => {
    it('returns the public user for a known id', async () => {
      repository.findById.mockResolvedValue(makeUser());
      await expect(service.me('user-1')).resolves.toMatchObject({
        id: 'user-1',
        email: 'ada@example.com',
      });
    });

    it('rejects an unknown id', async () => {
      repository.findById.mockResolvedValue(null);
      await expect(service.me('missing')).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });
  });
});

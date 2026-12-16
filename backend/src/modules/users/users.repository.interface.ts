export const USERS_REPOSITORY = Symbol('USERS_REPOSITORY');

export type UserRole = 'USER' | 'ADMIN';

/**
 * Internal user record. Includes passwordHash; services must never
 * return this shape directly without mapping it to a public user.
 */
export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface UsersRepository {
  findById(id: string): Promise<UserRecord | null>;
  findByEmail(email: string): Promise<UserRecord | null>;
  create(input: CreateUserData): Promise<UserRecord>;
}

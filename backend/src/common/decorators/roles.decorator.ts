import { SetMetadata } from '@nestjs/common';

import type { UserRole } from '../../modules/users/users.repository.interface';

export const ROLES_KEY = 'roles';

export const Roles = (
  ...roles: UserRole[]
): MethodDecorator & ClassDecorator => SetMetadata(ROLES_KEY, roles);

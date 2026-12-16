import { Module } from '@nestjs/common';

import { SqliteUsersRepository } from './repositories/sqlite-users.repository';
import { USERS_REPOSITORY } from './users.repository.interface';

@Module({
  providers: [
    {
      provide: USERS_REPOSITORY,
      useClass: SqliteUsersRepository,
    },
  ],
  exports: [USERS_REPOSITORY],
})
export class UsersModule {}

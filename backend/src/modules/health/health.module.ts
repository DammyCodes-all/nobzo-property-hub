import { Module } from '@nestjs/common';

import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { HEALTH_REPOSITORY } from './health-repository.interface';
import { SqliteHealthRepository } from './repositories/sqlite-health.repository';

@Module({
  controllers: [HealthController],
  providers: [
    HealthService,
    {
      provide: HEALTH_REPOSITORY,
      useClass: SqliteHealthRepository,
    },
  ],
})
export class HealthModule {}

import { Module } from '@nestjs/common';

import { PROPERTIES_REPOSITORY } from './properties-repository.interface';
import { PropertiesController } from './properties.controller';
import { PropertiesService } from './properties.service';
import { SqlitePropertiesRepository } from './repositories/sqlite-properties.repository';

@Module({
  controllers: [PropertiesController],
  providers: [
    PropertiesService,
    {
      provide: PROPERTIES_REPOSITORY,
      useClass: SqlitePropertiesRepository,
    },
  ],
})
export class PropertiesModule {}

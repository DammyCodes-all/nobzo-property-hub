import { Inject, Injectable } from '@nestjs/common';

import {
  HEALTH_REPOSITORY,
  type HealthRepository,
} from './health-repository.interface';

export interface HealthStatus {
  status: 'ok' | 'down';
  database: 'up' | 'down';
  uptime: number;
  timestamp: string;
}

@Injectable()
export class HealthService {
  constructor(
    @Inject(HEALTH_REPOSITORY)
    private readonly healthRepository: HealthRepository,
  ) {}

  async getStatus(): Promise<HealthStatus> {
    const databaseUp = await this.healthRepository.ping();
    return {
      status: databaseUp ? 'ok' : 'down',
      database: databaseUp ? 'up' : 'down',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }
}

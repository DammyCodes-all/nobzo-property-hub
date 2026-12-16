import {
  Controller,
  Get,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Public } from '../../common/decorators/public.decorator';
import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Database-backed health check' })
  @ApiOkResponse({
    description: 'Service and database are up',
    schema: {
      properties: {
        data: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'ok' },
            database: { type: 'string', example: 'up' },
            uptime: { type: 'number', example: 123.45 },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async getHealth() {
    const status = await this.healthService.getStatus();
    if (status.database === 'down') {
      // Object payload is preserved under `data` by the exception filter.
      throw new ServiceUnavailableException({
        status: status.status,
        database: status.database,
        uptime: status.uptime,
        timestamp: status.timestamp,
      });
    }
    return status;
  }
}

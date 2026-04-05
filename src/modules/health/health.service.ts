import { Injectable } from '@nestjs/common';
import type { HealthResponseDto } from './dto/health-response.dto';

@Injectable()
export class HealthService {
  check(): HealthResponseDto {
    return {
      service: 'localmatch-ai-api',
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}

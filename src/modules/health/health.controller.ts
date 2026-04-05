import { Controller, Get } from '@nestjs/common';
import { ApiInternalServerErrorResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiItemResponse } from '../../common/decorators/api-item-response.decorator';
import { ErrorResponseDto } from '../../common/dto/error-response.dto';
import { HealthResponseDto } from './dto/health-response.dto';
import { HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    summary: 'Check API availability',
    description: 'Returns a lightweight response that can be used by uptime probes.',
  })
  @ApiItemResponse(HealthResponseDto, 'Service is available')
  @ApiInternalServerErrorResponse({
    description: 'Unexpected application failure',
    type: ErrorResponseDto,
  })
  check(): HealthResponseDto {
    return this.healthService.check();
  }
}

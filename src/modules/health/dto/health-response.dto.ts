import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({
    example: 'localmatch-ai-api',
  })
  service!: string;

  @ApiProperty({
    example: 'ok',
  })
  status!: string;

  @ApiProperty({
    example: '2026-04-04T20:00:00.000Z',
  })
  timestamp!: string;
}

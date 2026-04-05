import { ApiProperty } from '@nestjs/swagger';

export class ItemResponseDto {
  @ApiProperty({
    description: 'Wrapped item payload',
    type: 'object',
    additionalProperties: true,
  })
  data!: object;
}

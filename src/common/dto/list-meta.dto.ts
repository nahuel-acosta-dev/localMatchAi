import { ApiProperty } from '@nestjs/swagger';

export class ListMetaDto {
  @ApiProperty({
    example: 10,
  })
  limit!: number;

  @ApiProperty({
    example: 0,
  })
  offset!: number;

  @ApiProperty({
    example: 120,
  })
  total!: number;
}

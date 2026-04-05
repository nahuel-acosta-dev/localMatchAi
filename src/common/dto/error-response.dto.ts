import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({
    example: 'INTERNAL_SERVER_ERROR',
  })
  errorId!: string;

  @ApiProperty({
    example: 'An unexpected error occurred',
  })
  message!: string;

  @ApiProperty({
    example: null,
    nullable: true,
    required: false,
    type: () => Object,
    additionalProperties: true,
  })
  data!: Record<string, unknown> | null;
}

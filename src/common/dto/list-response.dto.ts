import { ApiProperty } from '@nestjs/swagger';
import { ListMetaDto } from './list-meta.dto';

export class ListResponseDto {
  @ApiProperty({
    description: 'Wrapped collection payload',
    isArray: true,
    type: () => Object,
    additionalProperties: true,
  })
  data!: object[];

  @ApiProperty({
    type: () => ListMetaDto,
  })
  meta!: ListMetaDto;
}

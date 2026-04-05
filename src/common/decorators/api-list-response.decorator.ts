import { applyDecorators, type Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';
import { ListResponseDto } from '../dto/list-response.dto';

export function ApiListResponse(
  model: Type<unknown>,
  description = 'Successful list response',
): MethodDecorator {
  return applyDecorators(
    ApiExtraModels(ListResponseDto, model),
    ApiOkResponse({
      description,
      schema: {
        allOf: [
          {
            $ref: getSchemaPath(ListResponseDto),
          },
          {
            properties: {
              data: {
                type: 'array',
                items: {
                  $ref: getSchemaPath(model),
                },
              },
            },
          },
        ],
      },
    }),
  );
}

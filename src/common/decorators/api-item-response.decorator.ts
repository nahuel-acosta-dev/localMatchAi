import { applyDecorators, type Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';
import { ItemResponseDto } from '../dto/item-response.dto';

export function ApiItemResponse(
  model: Type<unknown>,
  description = 'Successful response',
): MethodDecorator {
  return applyDecorators(
    ApiExtraModels(ItemResponseDto, model),
    ApiOkResponse({
      description,
      schema: {
        allOf: [
          {
            $ref: getSchemaPath(ItemResponseDto),
          },
          {
            properties: {
              data: {
                $ref: getSchemaPath(model),
              },
            },
          },
        ],
      },
    }),
  );
}

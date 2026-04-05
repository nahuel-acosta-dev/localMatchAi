import { HttpException } from '@nestjs/common';
import type { ApiErrorResponse } from '../types/api-response.types';

export class AppException extends HttpException {
  constructor(
    statusCode: number,
    errorId: string,
    message: string,
    data: ApiErrorResponse['data'] = null,
  ) {
    super(
      {
        errorId,
        message,
        data,
      },
      statusCode,
    );
  }
}

import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { PinoLogger } from 'nestjs-pino';
import type { ApiErrorResponse } from '../types/api-response.types';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(ApiExceptionFilter.name);
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const normalizedError = this.normalizeException(exception);

    if (normalizedError.statusCode >= 500) {
      this.logger.error(
        {
          err: exception,
          errorId: normalizedError.errorId,
          method: request.method,
          path: request.url,
        },
        normalizedError.message,
      );
    } else {
      this.logger.warn(
        {
          errorId: normalizedError.errorId,
          method: request.method,
          path: request.url,
          statusCode: normalizedError.statusCode,
        },
        normalizedError.message,
      );
    }

    response.status(normalizedError.statusCode).json({
      errorId: normalizedError.errorId,
      message: normalizedError.message,
      data: normalizedError.data,
    });
  }

  private normalizeException(exception: unknown): ApiErrorResponse & { statusCode: number } {
    if (exception instanceof HttpException) {
      return this.normalizeHttpException(exception);
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      errorId: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
      data: null,
    };
  }

  private normalizeHttpException(
    exception: HttpException,
  ): ApiErrorResponse & { statusCode: number } {
    const statusCode = exception.getStatus();
    const errorId = this.statusToErrorId(statusCode);
    const response = exception.getResponse();

    if (typeof response === 'string') {
      return {
        statusCode,
        errorId,
        message: response,
        data: null,
      };
    }

    if (!this.isRecord(response)) {
      return {
        statusCode,
        errorId,
        message: exception.message,
        data: null,
      };
    }

    const responseErrorId = typeof response.errorId === 'string' ? response.errorId : errorId;
    const responseMessage = response.message;
    const responseData = response.data;

    if (Array.isArray(responseMessage)) {
      return {
        statusCode,
        errorId: responseErrorId,
        message:
          statusCode === 400 ? 'Request validation failed' : this.statusToHumanMessage(statusCode),
        data: {
          details: responseMessage,
        },
      };
    }

    return {
      statusCode,
      errorId: responseErrorId,
      message:
        typeof responseMessage === 'string'
          ? responseMessage
          : this.statusToHumanMessage(statusCode),
      data: this.isErrorData(responseData) ? responseData : null,
    };
  }

  private statusToErrorId(statusCode: number): string {
    const label = HttpStatus[statusCode];

    if (typeof label !== 'string') {
      return 'INTERNAL_SERVER_ERROR';
    }

    return label.toUpperCase();
  }

  private statusToHumanMessage(statusCode: number): string {
    const label = HttpStatus[statusCode];

    if (typeof label !== 'string') {
      return 'An unexpected error occurred';
    }

    return label
      .toLowerCase()
      .split('_')
      .map((token) => token.charAt(0).toUpperCase() + token.slice(1))
      .join(' ');
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }

  private isErrorData(value: unknown): value is ApiErrorResponse['data'] {
    return this.isRecord(value) || value === null;
  }
}

import {
  Injectable,
  InternalServerErrorException,
  type NestInterceptor,
  type ExecutionContext,
  type CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { map, type Observable } from 'rxjs';
import {
  API_RESPONSE_MODE_METADATA,
  type ApiResponseMode,
} from '../constants/api-response.constants';
import type { ApiListMeta, ApiListResponse, ApiListResult } from '../types/api-response.types';

@Injectable()
export class ApiResponseInterceptor implements NestInterceptor<unknown, unknown> {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler<unknown>): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const mode =
      this.reflector.getAllAndOverride<ApiResponseMode>(API_RESPONSE_MODE_METADATA, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 'item';

    return next
      .handle()
      .pipe(map((responseBody: unknown) => this.wrapResponse(responseBody, mode)));
  }

  private wrapResponse(responseBody: unknown, mode: ApiResponseMode): unknown {
    if (mode === 'raw') {
      return responseBody;
    }

    if (mode === 'list') {
      return this.toListResponse(responseBody);
    }

    return {
      data: responseBody,
    };
  }

  private toListResponse(responseBody: unknown): ApiListResponse<unknown> {
    if (!this.isListResult(responseBody)) {
      throw new InternalServerErrorException({
        errorId: 'INVALID_LIST_RESPONSE',
        message: 'List responses must return { items, meta }',
        data: null,
      });
    }

    return {
      data: responseBody.items,
      meta: responseBody.meta,
    };
  }

  private isListResult(responseBody: unknown): responseBody is ApiListResult<unknown> {
    if (!this.isRecord(responseBody)) {
      return false;
    }

    return Array.isArray(responseBody.items) && this.isListMeta(responseBody.meta);
  }

  private isListMeta(value: unknown): value is ApiListMeta {
    if (!this.isRecord(value)) {
      return false;
    }

    return (
      typeof value.limit === 'number' &&
      typeof value.offset === 'number' &&
      typeof value.total === 'number'
    );
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}

import { SetMetadata } from '@nestjs/common';
import {
  API_RESPONSE_MODE_METADATA,
  type ApiResponseMode,
} from '../constants/api-response.constants';

export function ResponseEnvelope(mode: ApiResponseMode): MethodDecorator & ClassDecorator {
  return SetMetadata(API_RESPONSE_MODE_METADATA, mode);
}

export function ListResponseEnvelope(): MethodDecorator & ClassDecorator {
  return ResponseEnvelope('list');
}

export function RawResponseEnvelope(): MethodDecorator & ClassDecorator {
  return ResponseEnvelope('raw');
}

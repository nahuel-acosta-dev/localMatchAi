import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { setupApplication } from '../src/setup-app';

describe('HealthController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupApplication(app);
    await app.init();
  });

  it('/health (GET)', async () => {
    return request(app.getHttpServer() as Parameters<typeof request>[0])
      .get('/health')
      .expect(200)
      .expect(
        ({
          body,
        }: {
          body: {
            data: {
              service: string;
              status: string;
              timestamp: string;
            };
          };
        }) => {
          expect(body.data.service).toBe('localmatch-ai-api');
          expect(body.data.status).toBe('ok');
          expect(new Date(body.data.timestamp).toISOString()).toBe(body.data.timestamp);
        },
      );
  });

  it('returns standardized errors for unknown routes', async () => {
    return request(app.getHttpServer() as Parameters<typeof request>[0])
      .get('/missing-route')
      .expect(404)
      .expect(
        ({
          body,
        }: {
          body: {
            errorId: string;
            message: string;
            data: Record<string, unknown> | null;
          };
        }) => {
          expect(body).toEqual({
            errorId: 'NOT_FOUND',
            message: 'Cannot GET /missing-route',
            data: null,
          });
        },
      );
  });

  afterEach(async () => {
    await app.close();
  });
});

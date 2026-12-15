import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/main.js';

/**
 * Boots the Nest application in memory for one HTTP case.
 * The CSV path and the SQLite path come from the environment already set by the case.
 * @returns The initialized application. Call `close` when the case finishes.
 * @example
 * const app = await createApp();
 * await app.close();
 */
export async function createApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

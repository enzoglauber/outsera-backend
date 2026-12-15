import 'reflect-metadata';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  ClassSerializerInterceptor,
  type INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { resolvePort } from './config/paths.js';

/**
 * Applies the HTTP contract: `/api` prefix, validation, response serialization, and Swagger.
 * @returns Nothing. The application instance is mutated.
 * @example
 * configureApp(app);
 */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector), {
      excludeExtraneousValues: true,
    }),
  );
  const config = new DocumentBuilder()
    .setTitle('Golden Raspberry Awards')
    .setDescription(
      'Worst Picture nominees, winners, and consecutive prize intervals.',
    )
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
}

/**
 * Creates the Nest application, loads the CSV seed, and listens for HTTP.
 * @returns The running application.
 * @example
 * const app = await bootstrap();
 */
export async function bootstrap(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  await app.listen(resolvePort());
  return app;
}

/**
 * Reports whether this module is the process entrypoint.
 * @returns True when Node was started with this file.
 * @example
 * const entry = isEntrypoint(process.argv[1], import.meta.url);
 */
export function isEntrypoint(
  invokedFrom: string | undefined,
  moduleUrl: string,
): boolean {
  if (!invokedFrom) {
    return false;
  }

  const invokedUrl = pathToFileURL(path.resolve(invokedFrom)).href;
  return invokedUrl === moduleUrl || `${invokedUrl}.js` === moduleUrl;
}

/**
 * Starts the HTTP server when this file is executed directly.
 * @returns The application when it starts, otherwise nothing.
 * @example
 * const app = await startIfEntrypoint();
 */
export async function startIfEntrypoint(
  invokedFrom: string | undefined = process.argv[1],
  moduleUrl: string = import.meta.url,
): Promise<INestApplication | undefined> {
  if (!isEntrypoint(invokedFrom, moduleUrl)) {
    return undefined;
  }
  return bootstrap();
}

await startIfEntrypoint();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { appMode } from './common/environment';
import { dataSourceOptions } from './database/data-source';
import { CORS_DOMAINS } from './common/cors-domains';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // The frontends allowed to call this API. Each variable may hold several
  // comma-separated URLs (e.g. the Render dev site + http://localhost:7700);
  // a trailing slash is ignored, since browsers send the origin without one.
  const origin = CORS_DOMAINS.flatMap((value) => value?.split(',') ?? [])
    .map((url) => url.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.enableCors({
    origin,
  });

  await app.listen(process.env.PORT ?? 3000);

  // Shows in the Render logs which database this service really uses
  Logger.log(
    `MODE=${appMode()} · database ${String(dataSourceOptions.database)} · CORS ${origin.join(', ')}`,
    'Bootstrap',
  );
}
bootstrap();

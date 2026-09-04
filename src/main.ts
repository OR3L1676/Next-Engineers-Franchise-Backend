import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const mode = process.env.MODE;

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const origin =
    mode === 'DEV' ? process.env.DEV_BASE_URL : process.env.PROD_BASE_URL;

  app.enableCors({
    origin,
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import * as express from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });

  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  // Raw body for Paystack webhook — must run before the JSON parser
  app.use('/api/v1/payments/webhook/paystack', express.raw({ type: 'application/json' }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors();
  app.useWebSocketAdapter(new IoAdapter(app));

  const port = process.env.PORT || process.env.API_PORT || 3000;
  await app.listen(port);
  console.log(`CityConnect API running on http://localhost:${port}/api/v1`);
}

bootstrap();

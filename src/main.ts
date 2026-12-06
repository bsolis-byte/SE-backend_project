import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import * as appModule from './app.module';

const AppModule = (appModule as any).AppModule ?? (appModule as any).default;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.setGlobalPrefix(''); // routes are defined explicitly in each controller
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
  }));
  const port = Number(process.env.PORT || 3000);
  await app.listen(port);
  console.log(`LeaseBilis API listening on http://localhost:${port}`);
}
bootstrap();

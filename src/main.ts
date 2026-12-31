import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { text } from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  // Attendance machines (ADMS push) send punches as plain text.
  app.use('/iclock', text({ type: '*/*', limit: '10mb' }));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await app.listen(process.env.PORT ?? 5000);
}
bootstrap();

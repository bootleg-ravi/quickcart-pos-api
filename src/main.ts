import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: false,
    }),
  );

  app.enableCors();
  app.getHttpAdapter().getInstance().disable('x-powered-by');

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  Logger.log(`QuickCart POS API running on http://localhost:${port}/api/v1`, 'Bootstrap');
}
bootstrap();

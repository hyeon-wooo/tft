import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule } from '@nestjs/swagger';
import { DocumentBuilder } from '@nestjs/swagger';
import * as express from 'express';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as cookieParser from 'cookie-parser';
import { LogLevel } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // 쿠키 사용
  app.use(cookieParser());

  app.useLogger(process.env.LOG_LEVEL?.split(',') as LogLevel[]);

  // cors 설정
  app.enableCors({
    origin:
      process.env.NODE_ENV === 'production'
        ? ['https://brosgg.com', 'https://www.brosgg.com']
        : [
            'http://localhost:8080',
            'http://localhost:8081',
            'http://localhost:3000',
            'https://brosgg.com',
            'https://www.brosgg.com',
          ],
    credentials: true,
    exposedHeaders: ['Authorization'],
  });

  // 정적파일
  app.use('/image', express.static(process.cwd() + '/upload/image'));

  const config = new DocumentBuilder()
    .setTitle('bros.gg API')
    .setVersion('0.1')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

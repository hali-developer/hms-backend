import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';
import { TransformInterceptor } from './shared/interceptors/transform.interceptor';
import { BigIntSerializationInterceptor } from './shared/interceptors/bigint-serialization.interceptor';
import helmet from 'helmet';
import * as compression from 'compression';
import * as cookieParser from 'cookie-parser';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Apply security middleware
  app.use(helmet());
  app.use((compression as any)());
  app.use((cookieParser as any)());

  // Enable CORS
  app.enableCors({
    origin: true, // In production, replace with specific domains
    credentials: true,
  });

  // Set global API prefix
  app.setGlobalPrefix('api/v1');

  // Register global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Register global filters and interceptors
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(
    new TransformInterceptor(),
    new BigIntSerializationInterceptor(),
  );

  // Setup Swagger OpenAPI document
  const config = new DocumentBuilder()
    .setTitle('Enterprise Hospital ERP + HIS + CRM + AI Platform')
    .setDescription(
      'Complete A–Z Core Platform Backend. Incorporates Auth, RBAC/ACL, Audit Trail Logs, dynamic Workflow State Machine, and Double-entry Accounting.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  logger.log(`===================================================`);
  logger.log(`🚀 Hospital ERP Monolith running on port ${port}`);
  logger.log(`📄 Open API Document available at http://localhost:${port}/docs`);
  logger.log(`===================================================`);
}
bootstrap();

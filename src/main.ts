import { NestFactory } from '@nestjs/core';

import { Logger } from '@nestjs/common';
import { AppModule } from './app.module.js';
import { DomainExceptionFilter } from './shared/exceptions/domain-exception.filter.js';


async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new DomainExceptionFilter());
  const port = process.env.PORT ?? 3000;

  // Global prefix
  app.setGlobalPrefix('api/v1');

  await app.listen(port);
  logger.log(`🚀 Server     : http://localhost:${port}`);
  logger.log(`📡 API        : http://localhost:${port}/api/v1`);
  logger.log(`🌍 Environment: ${process.env.NODE_ENV ?? 'development'}`);
}
bootstrap()
  .then(() => {
    console.log('Application started');
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

import 'reflect-metadata';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { config } from './config'; // validated at import: exits if something is missing
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security headers (and no "X-Powered-By: Express").
  app.use(helmet());

  // CORS: which browser origins (frontends) may call this API.
  // Tokens travel in the Authorization header, not in cookies, so no credentials.
  app.enableCors({
    origin: config.corsOrigins, // an exact list, never '*' for a private API
    exposedHeaders: ['X-Total-Count'], // otherwise JavaScript cannot read it
  });

  // IN: every @Body(), @Query() and @Param() typed with a DTO class is validated
  // before it reaches a controller method.
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // drop properties that are not in the DTO
    forbidNonWhitelisted: true, // ... and answer 400 if the client sent them
    transform: true, // plain JSON object -> instance of the DTO class
  }));

  // OUT: entities are serialized through class-transformer (@Expose, @Exclude).
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  // ERRORS: every error response has the same shape (ErrorResponseDto).
  app.useGlobalFilters(new HttpExceptionFilter());

  // API documentation, generated from controllers and DTOs: http://localhost:3000/docs
  const docs = new DocumentBuilder()
    .setTitle('Dogodki API')
    .setDescription('Demo aplikacija za predmet Razvoj spletnih rešitev')
    .setVersion('be-s6')
    .addBearerAuth() // "Authorize" button: paste the accessToken from /auth/login
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, docs), {
    swaggerOptions: { persistAuthorization: true },
  });

  await app.listen(config.port);
  console.log(`Dogodki API: http://localhost:${config.port}  (docs: /docs)`);
}
bootstrap();

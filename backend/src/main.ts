import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:3000';

  app.enableCors({
    origin: clientOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  const port = Number(process.env.APP_PORT ?? 10000);
  await app.listen(port, '0.0.0.0');
  console.log(`Proctoring API listening on http://localhost:${port}`);
}

void bootstrap();

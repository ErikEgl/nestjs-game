import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';

async function bootstrap() {
  dotenv.config();
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ? parseInt(process.env.PORT) : 4002;
  await app.listen(port);
  console.log(`Application is running on port ${port}`);
  console.log(`Open http://localhost:${port}/game/play`);
}
bootstrap();
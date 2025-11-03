import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DatabaseConnection } from './core/db/database.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Test database connection
  const dbConnection = app.get(DatabaseConnection);
  await dbConnection.testConnection();
  
  const port = process.env.APP_PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
}
bootstrap();

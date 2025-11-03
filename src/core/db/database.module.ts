import { Module, Global } from "@nestjs/common";
import mysql from "mysql2/promise";

export class DatabaseConnection {
  private pool: mysql.Pool;

  constructor() {
    this.pool = mysql.createPool({
      host: process.env.HOST || 'localhost',
      user: process.env.USER || 'root',
      password: process.env.PASSWORD || '',
      database: process.env.DATABASE || 'cajero_db',
      port: parseInt(process.env.PORT || '3306'),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  async query(sql: string, params?: any[]) {
    try {
      return await this.pool.execute(sql, params);
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  getPool() {
    return this.pool;
  }

  async testConnection() {
    try {
      const connection = await this.pool.getConnection();
      console.log('✅ Database connection successful');
      connection.release();
      return true;
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      return false;
    }
  }
}

@Global()
@Module({
  imports: [],
  controllers: [],
  providers: [DatabaseConnection],
  exports: [DatabaseConnection],
})
export class DatabaseModule {}
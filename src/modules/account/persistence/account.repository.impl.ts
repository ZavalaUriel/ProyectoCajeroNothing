import { Injectable } from '@nestjs/common';
import { DatabaseConnection } from '../../../core/db/database.module';
import { Account } from '../domain/entities/account.entity';
import { IAccountRepository } from '../domain/repositories/account.repository.interface';

@Injectable()
export class AccountRepositoryImpl implements IAccountRepository {
  constructor(private db: DatabaseConnection) {}

  async findById(id: number): Promise<Account | null> {
    const [rows]: any = await this.db.query(
      'SELECT * FROM accounts WHERE id = ?',
      [id],
    );
    return rows[0] || null;
  }

  async findByCardNumber(cardNumber: string): Promise<Account | null> {
    const [rows]: any = await this.db.query(
      'SELECT * FROM accounts WHERE card_number = ?',
      [cardNumber],
    );
    return rows[0] || null;
  }

  async create(entity: Account): Promise<Account> {
    const [result]: any = await this.db.query(
      'INSERT INTO accounts (card_number, pin, balance, holder_name) VALUES (?, ?, ?, ?)',
      [entity.cardNumber, entity.pin, entity.balance, entity.holderName || 'Titular'],
    );
    entity.id = result.insertId;
    return entity;
  }

  async update(id: number, entity: Partial<Account>): Promise<Account> {
    await this.db.query('UPDATE accounts SET ? WHERE id = ?', [entity, id]);
    const updated = await this.findById(id);
    if (!updated) throw new Error('Cuenta no encontrada después de actualizar');
    return updated;
  }

  async updateBalance(id: number, newBalance: number): Promise<void> {
    await this.db.query('UPDATE accounts SET balance = ? WHERE id = ?', [
      newBalance,
      id,
    ]);
  }

  async validatePin(cardNumber: string, pin: string): Promise<boolean> {
    const [rows]: any = await this.db.query(
      'SELECT pin FROM accounts WHERE card_number = ?',
      [cardNumber],
    );
    return rows[0]?.pin === pin;
  }
}
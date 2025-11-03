import { Injectable } from '@nestjs/common';
import { DatabaseConnection } from '../../../core/db/database.module';
import { Atm } from '../domain/entities/atm.entity';
import { IAtmRepository } from '../domain/repositories/atm.repository.interface';

@Injectable()
export class AtmRepositoryImpl implements IAtmRepository {
  constructor(private db: DatabaseConnection) {}

  async findById(id: number): Promise<Atm | null> {
    const [rows]: any = await this.db.query('SELECT * FROM atms WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async create(entity: Atm): Promise<Atm> {
    const [result]: any = await this.db.query(
      'INSERT INTO atms (location, balance) VALUES (?, ?)',
      [entity.location, entity.balance],
    );
    entity.id = result.insertId;
    return entity;
  }

  async update(id: number, entity: Partial<Atm>): Promise<Atm> {
    await this.db.query('UPDATE atms SET ? WHERE id = ?', [entity, id]);
    const updated = await this.findById(id);
    if (!updated) throw new Error('ATM no encontrado después de actualizar');
    return updated;
  }

  async updateBalance(id: number, newBalance: number): Promise<void> {
    await this.db.query('UPDATE atms SET balance = ? WHERE id = ?', [newBalance, id]);
  }

  async hasEnoughMoney(amount: number): Promise<boolean> {
    const [rows]: any = await this.db.query('SELECT balance FROM atms WHERE id = 1');
    return rows[0]?.balance >= amount;
  }
}

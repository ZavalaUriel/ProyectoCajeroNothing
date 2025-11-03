import { Atm } from '../entities/atm.entity';

export interface IAtmRepository {
  findById(id: number): Promise<Atm | null>;
  create(entity: Atm): Promise<Atm>;
  update(id: number, entity: Partial<Atm>): Promise<Atm>;
  updateBalance(id: number, newBalance: number): Promise<void>;
  hasEnoughMoney(amount: number): Promise<boolean>;
}

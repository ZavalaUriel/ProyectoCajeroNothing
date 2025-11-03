import { Account } from '../entities/account.entity';

export interface IAccountRepository {
  findById(id: number): Promise<Account | null>;
  findByCardNumber(cardNumber: string): Promise<Account | null>;
  create(entity: Account): Promise<Account>;
  update(id: number, entity: Partial<Account>): Promise<Account>;
  updateBalance(id: number, newBalance: number): Promise<void>;
  validatePin(cardNumber: string, pin: string): Promise<boolean>;
}

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable } from '@nestjs/common';
import { WithdrawAccountCommand } from '../commands/account.command';
import { AccountRepositoryImpl } from '../../persistence/account.repository.impl';

@Injectable()
@CommandHandler(WithdrawAccountCommand)
export class AccountHandler implements ICommandHandler<WithdrawAccountCommand> {
  constructor(private readonly accountRepository: AccountRepositoryImpl) {}

  async execute(command: WithdrawAccountCommand): Promise<any> {
    const { cardNumber, pin, amount } = command;

    // Buscar cuenta
    const account = await this.accountRepository.findByCardNumber(cardNumber);
    if (!account) {
      throw new Error('Cuenta no encontrada');
    }

    // Validar PIN
    if (!account.validatePin(pin)) {
      throw new Error('PIN incorrecto');
    }

    // Validar saldo
    if (account.balance < amount) {
      throw new Error('Saldo insuficiente');
    }

    // Realizar retiro
    account.balance -= amount;
    const accountId = typeof account.id === 'string' ? parseInt(account.id) : account.id;
    await this.accountRepository.updateBalance(accountId, account.balance);

    return {
      success: true,
      message: `Retiro exitoso de $${amount}`,
      balance: account.balance,
    };
  }
}
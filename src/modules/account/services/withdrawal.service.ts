import { Injectable } from '@nestjs/common';
import { AccountRepositoryImpl } from '../persistence/account.repository.impl';
import { AtmRepositoryImpl } from '../persistence/atm.repository.impl';
import { ExternalBankService } from './external-bank.service';
import { CardNumber } from '../domain/value-objects/card-number.vo';
import { Pin } from '../domain/value-objects/pin.vo';
import { Money } from '../domain/value-objects/money.vo';
import {
  InsufficientFundsException,
  InvalidPinException,
  CardNotFoundException,
  AtmInsufficientFundsException,
} from '../../../core/exceptions/custom.exceptions';

@Injectable()
export class WithdrawalService {
  constructor(
    private accountRepository: AccountRepositoryImpl,
    private atmRepository: AtmRepositoryImpl,
    private externalBankService: ExternalBankService,
  ) {}

  async processWithdrawal(cardNumber: string, amount: number, pin: string) {
    const card = new CardNumber(cardNumber);
    const isExternal = card.isExternal();

    if (isExternal) {
      return await this.processExternalWithdrawal(cardNumber, amount, pin);
    } else {
      return await this.processInternalWithdrawal(cardNumber, amount, pin);
    }
  }

  private async processInternalWithdrawal(
    cardNumber: string,
    amount: number,
    pin: string,
  ) {
    // Validar usando Value Objects
    const card = new CardNumber(cardNumber);
    const pinVo = new Pin(pin);
    const money = new Money(amount);

    // Buscar cuenta
    const account = await this.accountRepository.findByCardNumber(card.getValue());
    if (!account) {
      throw new CardNotFoundException();
    }

    // Validar PIN
    const accountPin = new Pin(account.pin);
    if (!pinVo.equals(accountPin)) {
      throw new InvalidPinException();
    }

    // Validar saldo de cuenta
    const accountBalance = new Money(account.balance);
    if (accountBalance.isLessThan(money)) {
      throw new InsufficientFundsException();
    }

    // Validar saldo del ATM
    const hasEnoughMoney = await this.atmRepository.hasEnoughMoney(money.getAmount());
    if (!hasEnoughMoney) {
      throw new AtmInsufficientFundsException();
    }

    // Realizar transacción
    const newBalance = accountBalance.subtract(money);
    const accountId = typeof account.id === 'string' ? parseInt(account.id) : account.id;
    await this.accountRepository.updateBalance(accountId, newBalance.getAmount());

    const atm = await this.atmRepository.findById(1);
    if (!atm) {
      throw new AtmInsufficientFundsException('Cajero no disponible');
    }
    const atmBalance = new Money(atm.balance);
    const newAtmBalance = atmBalance.subtract(money);
    await this.atmRepository.updateBalance(1, newAtmBalance.getAmount());

    return {
      success: true,
      message: `Retiro exitoso de ${money.format()}`,
      balance: newBalance.getAmount(),
      transactionId: `TXN-${Date.now()}`,
      isExternal: false,
    };
  }

  private async processExternalWithdrawal(
    cardNumber: string,
    amount: number,
    pin: string,
  ) {
    const money = new Money(amount);

    // Validar que el ATM tenga dinero
    const hasEnoughMoney = await this.atmRepository.hasEnoughMoney(money.getAmount());
    if (!hasEnoughMoney) {
      throw new AtmInsufficientFundsException();
    }

    // Procesar en banco externo
    const externalResult = await this.externalBankService.processWithdrawal({
      cardNumber,
      amount,
      pin,
    });

    if (!externalResult.success) {
      throw new Error(externalResult.message);
    }

    // Descontar del ATM local
    const atm = await this.atmRepository.findById(1);
    if (!atm) {
      throw new AtmInsufficientFundsException('Cajero no disponible');
    }
    const atmBalance = new Money(atm.balance);
    const newBalance = atmBalance.subtract(money);
    await this.atmRepository.updateBalance(1, newBalance.getAmount());

    return {
      success: true,
      message: `Retiro exitoso de ${money.format()} (Banco externo)`,
      balance: externalResult.balance,
      transactionId: `EXT-TXN-${Date.now()}`,
      isExternal: true,
    };
  }
}

import { Injectable } from '@nestjs/common';
import { AccountRepositoryImpl } from '../persistence/account.repository.impl';
import { AtmRepositoryImpl } from '../persistence/atm.repository.impl';
import { CardNumber } from '../domain/value-objects/card-number.vo';
import { Pin } from '../domain/value-objects/pin.vo';
import { Money } from '../domain/value-objects/money.vo';

@Injectable()
export class AccountViewModel {
  private _balance: number = 0;
  private _message: string = '';
  private _isLoading: boolean = false;
  private _error: string | null = null;

  constructor(
    private accountRepository: AccountRepositoryImpl,
    private atmRepository: AtmRepositoryImpl,
  ) {}

  // Getters para la vista
  get balance(): number {
    return this._balance;
  }

  get message(): string {
    return this._message;
  }

  get isLoading(): boolean {
    return this._isLoading;
  }

  get error(): string | null {
    return this._error;
  }

  async loadAccountBalance(cardNumber: string): Promise<void> {
    this._isLoading = true;
    this._error = null;

    try {
      const card = new CardNumber(cardNumber);
      const account = await this.accountRepository.findByCardNumber(card.getValue());
      
      if (account) {
        this._balance = account.balance;
        this._message = 'Saldo cargado exitosamente';
      } else {
        this._error = 'Tarjeta no encontrada';
      }
    } catch (error) {
      this._error = error.message || 'Error al cargar el saldo';
    } finally {
      this._isLoading = false;
    }
  }

  async validateWithdrawal(
    cardNumber: string,
    amount: number,
    pin: string,
  ): Promise<{ isValid: boolean; message: string }> {
    try {
      const card = new CardNumber(cardNumber);
      const pinVo = new Pin(pin);
      const money = new Money(amount);

      const account = await this.accountRepository.findByCardNumber(card.getValue());
      if (!account) {
        return { isValid: false, message: 'Tarjeta no válida' };
      }

      const accountPin = new Pin(account.pin);
      if (!pinVo.equals(accountPin)) {
        return { isValid: false, message: 'NIP incorrecto' };
      }

      const accountBalance = new Money(account.balance);
      if (accountBalance.isLessThan(money)) {
        return { isValid: false, message: 'Saldo insuficiente' };
      }

      const hasEnough = await this.atmRepository.hasEnoughMoney(money.getAmount());
      if (!hasEnough) {
        return { isValid: false, message: 'El cajero no tiene suficiente dinero' };
      }

      return { isValid: true, message: 'Validación exitosa' };
    } catch (error) {
      return { isValid: false, message: error.message || 'Error de validación' };
    }
  }

  updateMessage(message: string): void {
    this._message = message;
  }

  clearError(): void {
    this._error = null;
  }
}

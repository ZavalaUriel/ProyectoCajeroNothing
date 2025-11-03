import { Injectable } from '@nestjs/common';
import { IAccountView } from '../../../core/interfaces/view.interface';
import { WithdrawalService } from '../services/withdrawal.service';
import { AccountRepositoryImpl } from '../persistence/account.repository.impl';

@Injectable()
export class AccountPresenter {
  constructor(
    private withdrawalService: WithdrawalService,
    private accountRepository: AccountRepositoryImpl,
  ) {}

  async handleWithdrawal(
    view: IAccountView,
    cardNumber: string,
    amount: number,
    pin: string,
  ): Promise<void> {
    view.showLoading(true);

    try {
      const result = await this.withdrawalService.processWithdrawal(
        cardNumber,
        amount,
        pin,
      );

      view.displaySuccess(result.message);
      if (result.balance !== undefined) {
        view.displayBalance(result.balance);
      }
    } catch (error) {
      view.displayError(error.message || 'Error al procesar el retiro');
    } finally {
      view.showLoading(false);
    }
  }

  async handleBalanceInquiry(
    view: IAccountView,
    cardNumber: string,
    pin: string,
  ): Promise<void> {
    view.showLoading(true);

    try {
      const account = await this.accountRepository.findByCardNumber(cardNumber);
      
      if (!account) {
        view.displayError('Tarjeta no encontrada');
        return;
      }

      if (!account.validatePin(pin)) {
        view.displayError('NIP incorrecto');
        return;
      }

      view.displayBalance(account.balance);
      view.displaySuccess(`Saldo disponible: $${account.balance}`);
    } catch (error) {
      view.displayError(error.message || 'Error al consultar saldo');
    } finally {
      view.showLoading(false);
    }
  }
}

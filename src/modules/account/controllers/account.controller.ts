import { Controller, Post, Get, Body, Param, HttpException } from '@nestjs/common';
import { WithdrawalService } from '../services/withdrawal.service';
import { AccountViewModel } from '../viewmodels/account.viewmodel';
import { WithdrawalDto, AccountResponseDto } from '../dto/withdrawal.dto';

@Controller('api/account')
export class AccountController {
  constructor(
    private withdrawalService: WithdrawalService,
    private accountViewModel: AccountViewModel,
  ) {}

  @Post('withdraw')
  async withdraw(@Body() dto: WithdrawalDto): Promise<AccountResponseDto> {
    try {
      // Validar usando MVVM
      const validation = await this.accountViewModel.validateWithdrawal(
        dto.cardNumber,
        dto.amount,
        dto.pin,
      );

      if (!validation.isValid) {
        return {
          success: false,
          message: validation.message,
          error: validation.message,
        };
      }

      // Procesar retiro
      const result = await this.withdrawalService.processWithdrawal(
        dto.cardNumber,
        dto.amount,
        dto.pin,
      );

      return {
        success: true,
        message: result.message,
        data: {
          balance: result.balance,
          transactionId: result.transactionId,
          isExternal: result.isExternal,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error al procesar el retiro',
          error: error.message,
        },
        error.status || 500,
      );
    }
  }

  @Get('balance/:cardNumber/:pin')
  async getBalance(
    @Param('cardNumber') cardNumber: string,
    @Param('pin') pin: string,
  ): Promise<AccountResponseDto> {
    try {
      await this.accountViewModel.loadAccountBalance(cardNumber);
      
      return {
        success: true,
        message: 'Consulta exitosa',
        data: {
          balance: this.accountViewModel.balance,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error al consultar saldo',
          error: error.message,
        },
        error.status || 500,
      );
    }
  }

  @Post('external-withdraw')
  async externalWithdraw(@Body() dto: WithdrawalDto): Promise<AccountResponseDto> {
    try {
      const result = await this.withdrawalService.processWithdrawal(
        dto.cardNumber,
        dto.amount,
        dto.pin,
      );

      return {
        success: true,
        message: result.message,
        data: {
          balance: result.balance,
          transactionId: result.transactionId,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error al procesar el retiro externo',
          error: error.message,
        },
        error.status || 500,
      );
    }
  }
}
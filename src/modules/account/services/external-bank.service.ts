import { Injectable } from '@nestjs/common';
import { CardNumber } from '../domain/value-objects/card-number.vo';

export interface ExternalWithdrawalRequest {
  cardNumber: string;
  amount: number;
  pin: string;
}

export interface ExternalWithdrawalResponse {
  success: boolean;
  message: string;
  balance?: number;
}

@Injectable()
export class ExternalBankService {
  private readonly externalBankUrl =
    process.env.EXTERNAL_BANK_URL || 'http://localhost:3001';

  isExternalCard(cardNumber: string): boolean {
    try {
      const card = new CardNumber(cardNumber);
      return card.isExternal();
    } catch {
      return false;
    }
  }

  async processWithdrawal(
    request: ExternalWithdrawalRequest,
  ): Promise<ExternalWithdrawalResponse> {
    try {
      console.log(`🌐 Intentando conectar con banco externo: ${this.externalBankUrl}`);
      console.log(`📤 Enviando petición: ${JSON.stringify(request)}`);
      
      // Hacer llamada HTTP real al banco externo
      const response = await fetch(`${this.externalBankUrl}/api/account/external-withdraw`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cardNumber: request.cardNumber,
          amount: request.amount,
          pin: request.pin,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.log(`❌ Error del banco externo: ${response.status}`, errorData);
        return {
          success: false,
          message: errorData.message || `Error ${response.status}: ${response.statusText}`,
        };
      }

      const data = await response.json();
      console.log(`✅ Respuesta del banco externo:`, data);

      return {
        success: data.success || true,
        message: data.message || 'Retiro procesado en banco externo',
        balance: data.data?.balance || data.balance,
      };
    } catch (error) {
      console.error(`❌ Error de conexión con banco externo:`, error);
      return {
        success: false,
        message: `No se pudo conectar con el banco externo: ${error.message}`,
      };
    }
  }

  async validateAccount(
    cardNumber: string,
    pin: string,
  ): Promise<{ valid: boolean; balance?: number }> {
    try {
      console.log(`🔍 Validando cuenta externa: ${cardNumber}`);
      
      const response = await fetch(`${this.externalBankUrl}/api/account/balance/${cardNumber}/${pin}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.log(`❌ Cuenta externa no válida`);
        return { valid: false };
      }

      const data = await response.json();
      console.log(`✅ Cuenta externa validada`);

      return {
        valid: true,
        balance: data.data?.balance || data.balance,
      };
    } catch (error) {
      console.error(`❌ Error al validar cuenta externa:`, error);
      return { valid: false };
    }
  }
}

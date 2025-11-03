import { IsString, IsNumber, IsPositive, Length, Matches } from 'class-validator';

export class WithdrawalDto {
  @IsString()
  @Length(16, 16, { message: 'El número de tarjeta debe tener 16 dígitos' })
  @Matches(/^\d{16}$/, { message: 'El número de tarjeta debe contener solo dígitos' })
  cardNumber: string;

  @IsNumber()
  @IsPositive({ message: 'El monto debe ser mayor a 0' })
  amount: number;

  @IsString()
  @Length(4, 4, { message: 'El PIN debe tener 4 dígitos' })
  @Matches(/^\d{4}$/, { message: 'El PIN debe contener solo dígitos' })
  pin: string;
}

export class AccountResponseDto {
  success: boolean;
  message: string;
  data?: {
    balance?: number;
    transactionId?: string;
    holderName?: string;
    cardNumber?: string;
    isExternal?: boolean;
  };
  error?: string;
}

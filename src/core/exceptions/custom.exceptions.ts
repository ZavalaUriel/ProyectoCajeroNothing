import { HttpException, HttpStatus } from '@nestjs/common';

export class InsufficientFundsException extends HttpException {
  constructor(message = 'Saldo insuficiente') {
    super(message, HttpStatus.BAD_REQUEST);
  }
}

export class InvalidPinException extends HttpException {
  constructor(message = 'NIP incorrecto') {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}

export class CardNotFoundException extends HttpException {
  constructor(message = 'Tarjeta no encontrada') {
    super(message, HttpStatus.NOT_FOUND);
  }
}

export class AtmInsufficientFundsException extends HttpException {
  constructor(message = 'El cajero no tiene suficiente dinero') {
    super(message, HttpStatus.SERVICE_UNAVAILABLE);
  }
}

export class ExternalBankException extends HttpException {
  constructor(message = 'Error al comunicarse con el banco externo') {
    super(message, HttpStatus.BAD_GATEWAY);
  }
}

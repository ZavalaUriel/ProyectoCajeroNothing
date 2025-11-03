export class CardNumber {
  private readonly value: string;

  constructor(cardNumber: string) {
    if (!this.isValid(cardNumber)) {
      throw new Error('Número de tarjeta inválido (debe tener 16 dígitos)');
    }
    this.value = cardNumber;
  }

  private isValid(cardNumber: string): boolean {
    return /^\d{16}$/.test(cardNumber);
  }

  isExternal(): boolean {
    // Tarjetas que empiezan con 5 son del banco externo
    return this.value.startsWith('5');
  }

  getValue(): string {
    return this.value;
  }

  toString(): string {
    return this.value;
  }
}

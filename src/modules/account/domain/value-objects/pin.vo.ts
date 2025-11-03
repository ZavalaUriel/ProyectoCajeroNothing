export class Pin {
  private readonly value: string;

  constructor(pin: string) {
    if (!this.isValid(pin)) {
      throw new Error('PIN inválido (debe tener 4 dígitos)');
    }
    this.value = pin;
  }

  private isValid(pin: string): boolean {
    return /^\d{4}$/.test(pin);
  }

  equals(other: Pin): boolean {
    return this.value === other.value;
  }

  getValue(): string {
    return this.value;
  }
}

export class Money {
  private readonly amount: number;
  private readonly currency: string;

  constructor(amount: number, currency = 'MXN') {
    if (amount < 0) {
      throw new Error('El monto no puede ser negativo');
    }
    this.amount = amount;
    this.currency = currency;
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error('No se pueden sumar montos de diferentes monedas');
    }
    return new Money(this.amount + other.amount, this.currency);
  }

  subtract(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error('No se pueden restar montos de diferentes monedas');
    }
    if (this.amount < other.amount) {
      throw new Error('Fondos insuficientes');
    }
    return new Money(this.amount - other.amount, this.currency);
  }

  isGreaterThan(other: Money): boolean {
    return this.amount > other.amount;
  }

  isLessThan(other: Money): boolean {
    return this.amount < other.amount;
  }

  getAmount(): number {
    return this.amount;
  }

  format(): string {
    return `$${this.amount.toFixed(2)} ${this.currency}`;
  }
}

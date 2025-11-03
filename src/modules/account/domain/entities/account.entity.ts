export class Account {
  constructor(
    public id: number | string,
    public readonly cardNumber: string,
    public pin: string,
    public balance: number,
    public holderName?: string,
  ) {}

  public validatePin(pin: string): boolean {
    if (this.pin === pin) {
      return true;
    }
    throw new Error('PIN inválido');
  }

  public withdraw(amount: number): void {
    if (amount <= 0) {
      throw new Error('El monto debe ser mayor que cero');
    }
    if (amount > this.balance) {
      throw new Error('Saldo insuficiente');
    }
    this.balance -= amount;
  }

  public deposit(amount: number): void {
    if (amount <= 0) {
      throw new Error('El monto debe ser mayor que cero');
    }
    this.balance += amount;
  }
}
    
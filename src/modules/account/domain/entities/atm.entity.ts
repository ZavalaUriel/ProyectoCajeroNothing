export class Atm {
  constructor(
    public id: number,
    public location: string,
    public balance: number,
  ) {}

  public hasEnoughMoney(amount: number): boolean {
    return this.balance >= amount;
  }

  public withdraw(amount: number): void {
    if (amount <= 0) {
      throw new Error('El monto debe ser mayor que cero');
    }
    if (this.balance < amount) {
      throw new Error('El cajero no tiene suficiente dinero');
    }
    this.balance -= amount;
  }
}
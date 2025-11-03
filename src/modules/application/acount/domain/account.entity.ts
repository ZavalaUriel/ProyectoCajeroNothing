

export class Account {
    constructor(
        public readonly id: string,
        public readonly cardNumber: string,
        private nip: string,
        public balance: number
    ) {}

    public validateNip(nip: string): boolean {
        if (this.nip === nip) {
            return true;
        }
        throw new Error('NIP inválido');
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
        this.balance += amount;
    }
}
    
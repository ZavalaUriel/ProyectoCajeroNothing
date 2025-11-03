// Comandos para la gestión de cuentas
// Aquí puedes definir los comandos relacionados con las cuentas, como crear, actualizar o eliminar una cuenta.
// es la primera parte del patrón CQRS (Command Query Responsibility Segregation)

export class CreateAccountCommand {
    constructor(
        public readonly id: string,
        public readonly cardNumber: string,
        public readonly validateNip: string,
        public readonly balance: number
    ) {}
}

export class WithdrawAccountCommand {
    constructor(
        public readonly cardNumber: string,
        public readonly nip: string,
        public readonly balance: number
    ) {}

}


import { WithdrawAccountCommand } from "./account.command";
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { AccountRepository } from "../dao/account.repository";

@CommandHandler(WithdrawAccountCommand)
export class AccountHandler implements ICommandHandler<WithdrawAccountCommand> {

    constructor(private readonly accountRepository: AccountRepository) {}

    async execute(command: WithdrawAccountCommand): Promise<any> {
        const { cardNumber, nip, balance } = command;
        // Lógica para procesar el retiro de la cuenta
        const account = await this.accountRepository.findByCardNumber(cardNumber);
        if (!account) {
            throw new Error('Cuenta no encontrada');
        }

        if (!account.validateNip(nip)) {
            throw new Error('NIP incorrecto');
        }

        if (account.balance < balance) {
            throw new Error('Saldo insuficiente');
        }

        account.balance -= balance;
        await this.accountRepository.updateAccount(account);
        return account;
    }

}
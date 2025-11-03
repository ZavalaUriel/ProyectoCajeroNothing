// Aqui se define el repositorio de cuentas de usuario
// Sera nuestro canal para interactuar con la base de datos
// haremos la conexion y las consultas necesarias

import { DatabaseConnection } from "src/core/db/database.module";
import { Account } from "../domain/account.entity";
import { Injectable } from "@nestjs/common";


@Injectable()
export class AccountRepository {
    constructor(private db: DatabaseConnection) {}

    public async findByCardNumber(cardNumber: string): Promise<Account | null> {
        const [rows] = await this.db.query(
            "SELECT * FROM accounts WHERE card_number = $1",
            [cardNumber]
        );
        const accounts = rows as Account[];
        return accounts.length ? accounts[0] : null;
    }

    public async createAccount(account: Account): Promise<void> {
        await this.db.query(
            "INSERT INTO accounts (id, card_number, nip, balance) VALUES ($1, $2, $3, $4)",
            [account.id, account.cardNumber, account.validateNip, account.balance]
        );
    }

    public async updateAccount(account: Account): Promise<void> {
        await this.db.query(
            "UPDATE accounts SET card_number = $1, nip = $2, balance = $3 WHERE id = $4",
            [account.cardNumber, account.validateNip, account.balance, account.id]
        );
    }

    public async deleteAccount(id: string): Promise<void> {
        await this.db.query("DELETE FROM accounts WHERE id = $1", [id]);
    }
}
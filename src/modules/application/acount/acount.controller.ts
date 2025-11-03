import { Body, Controller, Post, ValidationPipe } from "@nestjs/common";
import { CommandBus } from "@nestjs/cqrs";
import { AccountDto } from "./dto/account.dto";
import { WithdrawAccountCommand } from "../../application/acount/cqrs/account.command";

@Controller('atm')
export class AtmController {

   constructor(private readonly commandBus: CommandBus) {

   }

   @Post('withdraw')
   async withdraw(@Body(new ValidationPipe()) accountDto: AccountDto) {
        const { cardNumber, nip, balance } = accountDto;
        
        const command = new WithdrawAccountCommand(cardNumber, nip, balance);
        
        try {
            const result = await this.commandBus.execute(command);
            return {
                success: true,
                message: 'Retiro exitoso',
                data: result,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
            };
        }

}


}
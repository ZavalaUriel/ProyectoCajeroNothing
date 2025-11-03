import { Module } from '@nestjs/common';
import { AccountController } from './controllers/account.controller';
import { AccountRepositoryImpl } from './persistence/account.repository.impl';
import { AtmRepositoryImpl } from './persistence/atm.repository.impl';
import { WithdrawalService } from './services/withdrawal.service';
import { ExternalBankService } from './services/external-bank.service';
import { AccountViewModel } from './viewmodels/account.viewmodel';
import { AccountPresenter } from './presenters/account.presenter';
import { DatabaseModule } from '../../core/db/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [AccountController],
  providers: [
    // Repositories
    AccountRepositoryImpl,
    AtmRepositoryImpl,
    
    // Services
    WithdrawalService,
    ExternalBankService,
    
    // MVVM & MVP
    AccountViewModel,
    AccountPresenter,
  ],
  exports: [
    AccountRepositoryImpl,
    AtmRepositoryImpl,
    WithdrawalService,
    ExternalBankService,
  ],
})
export class AccountModule {}

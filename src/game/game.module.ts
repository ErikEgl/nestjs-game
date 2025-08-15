import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { GameController } from './game.controller';
import { GameService } from './game.service';
import { MessageStrategyService } from '../strategy/message-strategy.service';
import { PurchaseStrategyService } from '../strategy/purchase-strategy.service';
import { MessageDecryptorService } from 'src/message-decryptor.service';
import { StatisticsService } from 'src/statistics.service';

@Module({
  imports: [HttpModule],
  controllers: [GameController],
  providers: [
    GameService,
    MessageStrategyService,
    PurchaseStrategyService,
    MessageDecryptorService,
    StatisticsService
  ]
})
export class GameModule {}

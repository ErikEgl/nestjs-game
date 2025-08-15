import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GameModule } from './game/game.module';
import { MessageDecryptorService } from './message-decryptor.service';
import { StatisticsService } from './statistics.service';

@Module({
  imports: [HttpModule, GameModule],
  controllers: [AppController],
  providers: [AppService, MessageDecryptorService, StatisticsService],
  exports: [MessageDecryptorService, StatisticsService]
})
export class AppModule {}

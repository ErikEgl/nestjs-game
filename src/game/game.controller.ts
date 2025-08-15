import { Controller, Get, Logger } from '@nestjs/common';
import { GameService } from './game.service';
import { MessageStrategyService } from '../strategy/message-strategy.service';
import { PurchaseStrategyService } from '../strategy/purchase-strategy.service';
import { MessageDecryptorService } from 'src/message-decryptor.service';
import { StatisticsService } from 'src/statistics.service';
import { GameConfig } from './game.config';
import { MessageDto } from './dto/message.dto';
import { Buffer } from 'buffer';

@Controller('game')
export class GameController {
  private readonly logger = new Logger(GameController.name);

  constructor(
    private readonly gameService: GameService,
    private readonly messageStrategy: MessageStrategyService,
    private readonly purchaseStrategy: PurchaseStrategyService,
    private readonly decryptor: MessageDecryptorService,
    private readonly stats: StatisticsService
  ) {}

  @Get('play')
  async playGame() {
    const tryBase64Decode = (str: string): string => {
      try {
        const decoded = Buffer.from(str, 'base64').toString('utf-8');
        if (/^[\x20-\x7E]+$/.test(decoded)) {
          return decoded;
        }
        return str;
      } catch {
        return str;
      }
    };
    let gameState;
    try {
      gameState = await this.gameService.startGame();
    } catch (e: any) {
      this.logger.error('Failed to start game', e?.message ?? e);
      return { success: false, error: 'Failed to start game' };
    }

    let attempts = 0;

    // Функция для декодирования base64 строки, если возможно (для логов)
    const decodeBase64IfNeeded = (str: string): string => {
      const base64Regex = /^[A-Za-z0-9+/=]+$/;
      if (base64Regex.test(str)) {
        try {
          return Buffer.from(str, 'base64').toString('utf-8');
        } catch {
          return str;
        }
      }
      return str;
    };

    while (gameState.lives > 0 && gameState.score < GameConfig.targetScore) {
      attempts++;
      try {

        let messages: MessageDto[] = [];
        try {
          messages = await this.gameService.getMessages(gameState.gameId);
          this.logger.debug('Messages received:', messages);
        } catch (e) {
          this.logger.warn('Failed to fetch messages, continuing loop');
          messages = [];
        }

 
        messages = messages.map((m) => this.decryptor.decrypt(m));
        const filteredMessages = messages.filter(m => m.encrypted === 0 || m.encrypted === undefined || m.encrypted === null);

        this.logger.debug(`Filtered messages count: ${filteredMessages.length}`);


        const best = this.messageStrategy.selectBestMessage(filteredMessages, {
          lives: gameState.lives,
          level: gameState.level,
          gold: gameState.gold
        });

        if (best) {
          const adIdForLog = best.encrypted === 1
            ? (() => {
                try {
                  return Buffer.from(best.adId, 'base64').toString('utf-8');
                } catch {
                  return best.adId;
                }
              })()
            : best.adId;

          try {
            this.logger.debug('Messages:', messages);
            this.logger.debug('Selected best message:', best);
            this.logger.debug('Attempting to solve message with adId:', best.adId);

            const adIdToUse = tryBase64Decode(best.adId);

            const result = await this.gameService.solveMessage(gameState.gameId, adIdToUse);

            gameState = {
              ...gameState,
              lives: result.lives ?? gameState.lives,
              gold: result.gold ?? gameState.gold,
              score: result.score ?? gameState.score,
              turn: result.turn ?? gameState.turn
            };

            this.logger.debug(`Attempting to solve message with adId: ${adIdForLog}`);
            this.logger.debug(`Solved ${adIdForLog}: score=${gameState.score} lives=${gameState.lives} gold=${gameState.gold}`);
          } catch (e) {
            this.logger.debug(`Attempting to solve message with adId: ${best.adId}`);
            this.logger.warn('Failed to solve message, skipping');
          }
        } else {
          this.logger.debug('No message chosen this turn.');
        }

     
        try {
          const items = await this.gameService.getShopItems(gameState.gameId);
          const toBuy = this.purchaseStrategy.shouldPurchaseItem(
            gameState.gold,
            items,
            gameState.level,
            gameState.lives
          );
          if (toBuy) {
            try {
              const purchase = await this.gameService.purchaseItem(gameState.gameId, toBuy.id);
              gameState = {
                ...gameState,
                lives: purchase.lives ?? gameState.lives,
                gold: purchase.gold ?? gameState.gold,
                score: purchase.score ?? gameState.score,
                turn: purchase.turn ?? gameState.turn
              };
              this.logger.debug(`Purchased ${toBuy.name} (${toBuy.id})`);
            } catch {
              this.logger.warn('Purchase failed, continuing');
            }
          }
        } catch {
          this.logger.warn('Failed to fetch shop items');
        }

        if (attempts % 10 === 0) {
          this.logger.debug(`Game state at attempt ${attempts}: score=${gameState.score}, lives=${gameState.lives}, gold=${gameState.gold}, turn=${gameState.turn}`);
        }

        await new Promise((r) => setTimeout(r, GameConfig.requestDelay));
      } catch (loopErr) {
        this.logger.error('Unexpected error in game loop', loopErr as any);
      }

      if (attempts > 2000) {
        this.logger.warn('Max attempts reached, exiting loop to avoid infinite loop');
        break;
      }
    }

    this.stats.addGameScore(gameState.score ?? 0);GameService

    const success = (gameState.score ?? 0) >= GameConfig.targetScore;
    return {
      success,
      score: gameState.score,
      lives: gameState.lives,
      attempts
    };
  }
}

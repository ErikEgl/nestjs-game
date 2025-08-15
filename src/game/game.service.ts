import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom, timeout } from 'rxjs';
import { AxiosResponse } from 'axios';
import { GameStateDto } from './dto/game-state.dto';
import { MessageDto } from './dto/message.dto';
import { ShopItemDto } from './dto/shop-item.dto';
import { GameConfig } from './game.config';

@Injectable()
export class GameService {
  private readonly logger = new Logger(GameService.name);
  private readonly BASE_URL = GameConfig.defaultApiBase;

  constructor(private readonly httpService: HttpService) {}

  private async callApi<T>(method: 'get' | 'post', path: string, body?: any, retries = 2): Promise<T> {
    const url = `${this.BASE_URL}${path}`;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        let obs = method === 'get'
          ? this.httpService.get<T>(url, { timeout: GameConfig.apiTimeout })
          : this.httpService.post<T>(url, body ?? {}, { timeout: GameConfig.apiTimeout });

        const resp: AxiosResponse<T> = await firstValueFrom(obs.pipe(timeout({ each: GameConfig.apiTimeout })));
        if (!resp || !resp.data) {
          throw new Error('Empty response');
        }
        return resp.data;
      } catch (e: any) {
        const msg = e?.message ?? e;
        this.logger.warn(`API ${method.toUpperCase()} ${url} failed (attempt ${attempt + 1}/${retries + 1}): ${msg}`);
        if (attempt === retries) {
          throw new Error(`API request failed after ${retries + 1} attempts: ${msg}`);
        }
        // small backoff
        await this.sleep(200 * (attempt + 1));
      }
    }
    throw new Error('Unreachable');
  }

  async startGame(): Promise<GameStateDto> {
    return this.callApi<GameStateDto>('post', `/game/start`, {});
  }

  async getMessages(gameId: string): Promise<MessageDto[]> {
    return this.callApi<MessageDto[]>('get', `/${gameId}/messages`);
  }

  async solveMessage(gameId: string, adId: string): Promise<any> {
    const encodedAdId = encodeURIComponent(adId);
    return this.callApi<any>('post', `/${gameId}/solve/${encodedAdId}`, {});
  }

  async getShopItems(gameId: string): Promise<ShopItemDto[]> {
    return this.callApi<ShopItemDto[]>('get', `/${gameId}/shop`);
  }

  async purchaseItem(gameId: string, itemId: string): Promise<any> {
    return this.callApi<any>('post', `/${gameId}/shop/buy/${itemId}`, {});
  }

  private sleep(ms: number) {
    return new Promise((res) => setTimeout(res, ms));
  }
}

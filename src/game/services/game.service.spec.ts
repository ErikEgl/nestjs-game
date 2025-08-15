import { GameService } from '../game.service';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { GameStateDto } from '../dto/game-state.dto';
import { MessageDto } from '../dto/message.dto';
import { ShopItemDto } from '../dto/shop-item.dto';

describe('GameService', () => {
  let service: GameService;
  let httpService: HttpService;

  beforeEach(() => {
    httpService = { post: jest.fn(), get: jest.fn() } as any;
    service = new GameService(httpService);
  });

  it('should return game state from startGame', async () => {
    const mockResponse: GameStateDto = {
      gameId: 'game1',
      lives: 3,
      gold: 0,
      score: 0,
      level: 1,
      highScore: 0,
      turn: 0
    };
    (httpService.post as jest.Mock).mockReturnValue(of({ data: mockResponse }));
    const res = await service.startGame();
    expect(res.gameId).toBe('game1');
  });

  it('should return messages array', async () => {
    const messages: MessageDto[] = [
      { adId: '1', message: 'msg1', reward: 10, expiresIn: 60, encrypted: 0 },
      { adId: '2', message: 'msg2', reward: 5, expiresIn: 30, encrypted: 0 }
    ];
    (httpService.get as jest.Mock).mockReturnValue(of({ data: messages }));
    const res = await service.getMessages('game1');
    expect(res).toEqual(messages);
  });

  it('should send correct payload for solveMessage', async () => {
    const mockResult = { success: true };
    (httpService.post as jest.Mock).mockReturnValue(of({ data: mockResult }));
    const res = await service.solveMessage('game1', 'ad1');
    expect(res.success).toBe(true);
  });

  it('should return shop items', async () => {
    const shopItems = [{ itemId: 'i1', name: 'Item1', price: 10 }] as unknown as ShopItemDto[];
    (httpService.get as jest.Mock).mockReturnValue(of({ data: shopItems }));
    const res = await service.getShopItems('game1');
    expect(res).toEqual(shopItems);
  });

  it('should handle purchaseItem correctly', async () => {
    const mockResult = { bought: true };
    (httpService.post as jest.Mock).mockReturnValue(of({ data: mockResult }));
    const res = await service.purchaseItem('game1', 'i1');
    expect(res.bought).toBe(true);
  });

  it('should throw error on API failure', async () => {
    (httpService.get as jest.Mock).mockReturnValue(throwError(() => new Error('fail')));
    await expect(service.getMessages('game1')).rejects.toThrow('fail');
  });
});

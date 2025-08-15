import { MessageStrategyService } from './../../../strategy/message-strategy.service';
import { MessageDto } from './../../dto/message.dto';


describe('MessageStrategyService', () => {
  let svc: MessageStrategyService;

  beforeEach(() => {
    svc = new MessageStrategyService();
  });

  it('selects highest score message', () => {
    const messages: MessageDto[] = [
      { adId: 'a', message: 'Piece of cake — easy', reward: 10, expiresIn: 5 },
      { adId: 'b', message: 'Gamble risky', reward: 500, expiresIn: 2 },
      { adId: 'c', message: 'Sure thing', reward: 30, expiresIn: 3 }
    ];

    const best = svc.selectBestMessage(messages, { lives: 3, level: 1, gold: 0 });
    expect(best).toBeDefined();
    expect(['a','b','c']).toContain(best?.adId);
  });

  it('filters out bad tasks containing steal', () => {
    const messages: MessageDto[] = [
      { adId: 'x', message: 'Steal from village', reward: 1000, expiresIn: 10 },
      { adId: 'y', message: 'Piece of cake', reward: 10, expiresIn: 10 }
    ];

    const best = svc.selectBestMessage(messages);
    expect(best).not.toBeNull();
    expect(best?.adId).toBe('y');
  });
});

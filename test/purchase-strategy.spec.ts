import { PurchaseStrategyService } from '../src/strategy/purchase-strategy.service';
import { ShopItemDto } from '../src/game/dto/shop-item.dto';

describe('PurchaseStrategyService', () => {
  let svc: PurchaseStrategyService;
  
  beforeEach(() => {
    svc = new PurchaseStrategyService();
  });

  it('buys potion when lives low', () => {
    const items: ShopItemDto[] = [
      { id: '1', name: 'Healing Potion', cost: 50 },
      { id: '2', name: 'Claw', cost: 150 }
    ];
    const buy = svc.shouldPurchaseItem(60, items, 1, 2);
    expect(buy).not.toBeNull();
    expect(buy?.name).toMatch(/heal/i);
  });

  it('returns null when no affordable items', () => {
    const items: ShopItemDto[] = [{ id: '1', name: 'Expensive Sword', cost: 500 }];
    const buy = svc.shouldPurchaseItem(10, items, 1, 5);
    expect(buy).toBeNull();
  });

  it('buys stat-boosting items when available', () => {
    const items: ShopItemDto[] = [
      { id: '1', name: 'Dragon Wing', cost: 80 },
      { id: '2', name: 'Magic Shield', cost: 120 }
    ];
    const buy = svc.shouldPurchaseItem(200, items, 1, 3);
    expect(buy).not.toBeNull();
    expect(buy?.name).toMatch(/wing|shield/i);
  });

  it('returns null when gold is too low after purchase', () => {
    const items: ShopItemDto[] = [
      { id: '1', name: 'Cheap Item', cost: 95 }
    ];
    const buy = svc.shouldPurchaseItem(100, items, 1, 3);
    expect(buy).toBeNull();
  });
});
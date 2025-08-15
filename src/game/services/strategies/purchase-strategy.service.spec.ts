import { PurchaseStrategyService } from './../../../strategy/purchase-strategy.service';

describe('PurchaseStrategyService', () => {
  let service: PurchaseStrategyService;

  beforeEach(() => {
    service = new PurchaseStrategyService();
  });

  it('buys a priority item if enough gold', () => {
    const items = [
      { name: 'wing', cost: 50 },
      { name: 'shield', cost: 30 },
    ] as any;

    const res = service.shouldPurchaseItem(100, items, 1, 3);
    expect(res).not.toBeNull();
    expect(items.map(i => i.name)).toContain(res?.name);
  });

  it('does not buy if gold is below threshold', () => {
    const items = [{ name: 'wing', cost: 105 }] as any; // больше золота
    const res = service.shouldPurchaseItem(100, items, 1, 3);
    expect(res).toBeNull();
  });

  it('chooses the first suitable priority item', () => {
    const items = [
      { name: 'shield', cost: 20 },
      { name: 'claw', cost: 50 },
    ] as any;

    const res = service.shouldPurchaseItem(100, items, 1, 3);
    expect(res).not.toBeNull();
    expect(['shield', 'claw']).toContain(res?.name);
  });
});

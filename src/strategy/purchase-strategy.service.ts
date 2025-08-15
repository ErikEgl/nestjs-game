import { Injectable } from '@nestjs/common';
import { ShopItemDto } from '../game/dto/shop-item.dto';

@Injectable()
export class PurchaseStrategyService {
  /**
   * Decide what to buy
   * Priority:
   * 1) If lives are low and healing potion available -> buy
   * 2) If an item gives good boost and affordable -> buy
   * 3) Otherwise skip
   */
  shouldPurchaseItem(
    gold: number,
    items: ShopItemDto[],
    currentLevel: number,
    currentLives: number
  ): ShopItemDto | null {
    if (!items || items.length === 0) return null;

    // prefer Healing potion when lives low
    if (currentLives <= 2) {
      const potion = items.find((i) => /heal|potion|healing/i.test(i.name) && i.cost <= gold);
      if (potion) return potion;
    }

    // affordable items
    const affordable = items.filter((i) => i.cost <= gold);
    if (affordable.length === 0) return null;

    // prefer stat-boosting items (names typical in game)
    const priority = affordable.filter((i) => /wing|claw|scale|armor|shield|sword/i.test(i.name));
    if (priority.length > 0) {
      // pick cheapest priority to conserve gold but still get benefit
      priority.sort((a, b) => a.cost - b.cost);
      return priority[0];
    }

    // fallback: buy cheapest affordable if gold after buy still >= 10
    affordable.sort((a, b) => a.cost - b.cost);
    const chosen = affordable[0];
    if (gold - chosen.cost >= 10) return chosen;

    return null;
  }
}

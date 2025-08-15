import { Injectable, Logger } from '@nestjs/common';
import { MessageDto } from '../game/dto/message.dto';

type ProbabilityPhrase =
  | 'Piece of cake'
  | 'Walk in the park'
  | 'Sure thing'
  | 'Quite likely'
  | 'Risky'
  | 'Gamble'
  | 'Hmmm....'
  | 'Playing with fire'
  | 'Suicide mission';

@Injectable()
export class MessageStrategyService {
  private readonly logger = new Logger(MessageStrategyService.name);
  private readonly PROBABILITY_MAP: Record<ProbabilityPhrase, number> = {
    'Piece of cake': 0.95,
    'Walk in the park': 0.9,
    'Sure thing': 0.8,
    'Quite likely': 0.65,
    'Risky': 0.45,
    'Hmmm....': 0.4,
    'Gamble': 0.3,
    'Playing with fire': 0.15,
    'Suicide mission': 0.05
  };

  /**
   * Choose best message to solve based on:
   * - reward
   * - parsed probability from text
   * - time to expire
   * - avoid reputation-damaging tasks (strings like 'Steal', 'Betray')
   */
selectBestMessage(messages: MessageDto[], gameState?: { lives: number; level: number; gold: number }): MessageDto | null {
  this.logger.debug(`Selecting from ${messages.length} messages`);

  if (!messages || messages.length === 0) {
    this.logger.debug('No messages provided');
    return null;
  }

  const valid = messages.filter((m) => m.reward >= 0 && typeof m.expiresIn === 'number');
  this.logger.debug(`Valid messages count: ${valid.length}`);

  const filtered = valid.filter((m) => {
    const t = m.message.toLowerCase();
    if (t.includes('steal') || t.includes('betray') || t.includes('murder')) return false;
    return true;
  });
  this.logger.debug(`Filtered messages count (excluded steal/betray/murder): ${filtered.length}`);

  const pool = filtered.length > 0 ? filtered : valid;

  const avgExpires = pool.reduce((s, m) => s + m.expiresIn, 0) / pool.length;
  const avgReward = pool.reduce((s, m) => s + m.reward, 0) / pool.length;

  const scored = pool.map((m) => {
    const prob = this.parseProbability(m.message);
    let score = m.reward * prob;

    if (m.expiresIn >= avgExpires) score *= 1.15;
    if (m.reward >= avgReward * 1.2) score *= 1.2;
    if (prob < 0.3) score *= 0.6;
    if (gameState && gameState.lives <= 1 && prob < 0.5) score *= 0.5;
    if (gameState && gameState.gold < 50 && m.reward > 150) score *= 1.1;

    this.logger.debug(`Msg: "${m.message}", reward: ${m.reward}, prob: ${prob}, score: ${score}`);

    return { m, score };
  });

  scored.sort((a, b) => b.score - a.score);

  if (scored.length === 0 || scored[0].score <= 0) {
    this.logger.debug('No message with positive score found');
    return null;
  }

  this.logger.debug(`Chosen message: "${scored[0].m.message}" with score: ${scored[0].score}`);

  return scored[0].m;
}


  private parseProbability(message: string): number {
    const found = Object.keys(this.PROBABILITY_MAP).find((phrase) =>
      message.toLowerCase().includes(phrase.toLowerCase())
    ) as ProbabilityPhrase | undefined;

    return found ? this.PROBABILITY_MAP[found] : 0.25;
  }
}

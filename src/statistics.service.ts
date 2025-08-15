import { Injectable } from '@nestjs/common';

@Injectable()
export class StatisticsService {
  private readonly scores: number[] = [];

  addGameScore(score: number) {
    if (typeof score === 'number' && !Number.isNaN(score)) {
      this.scores.push(score);
    }
  }

  getStats() {
    if (this.scores.length === 0) {
      return {
        totalGames: 0,
        wins: 0,
        averageScore: 0,
        minScore: 0,
        maxScore: 0
      };
    }
    const total = this.scores.length;
    const wins = this.scores.filter((s) => s >= 1000).length;
    const sum = this.scores.reduce((a, b) => a + b, 0);
    return {
      totalGames: total,
      wins,
      averageScore: Math.round(sum / total),
      minScore: Math.min(...this.scores),
      maxScore: Math.max(...this.scores)
    };
  }
}

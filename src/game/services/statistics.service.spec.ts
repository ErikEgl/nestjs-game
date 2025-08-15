import { StatisticsService } from '../../statistics.service';

describe('StatisticsService', () => {
  let service: StatisticsService;

  beforeEach(() => {
    service = new StatisticsService();
  });

  it('should update game statistics', () => {
    service.addGameScore(100);
    service.addGameScore(200);

    const stats = service.getStats();
    expect(stats.totalGames).toBe(2);
    expect(stats.averageScore).toBe(150);
    expect(stats.minScore).toBe(100);
    expect(stats.maxScore).toBe(200);
    expect(stats.wins).toBe(0);
  });

  it('should return default stats when no games played', () => {
    expect(service.getStats()).toEqual({
      totalGames: 0,
      wins: 0,
      averageScore: 0,
      minScore: 0,
      maxScore: 0
    });
  });

  it('should correctly count wins', () => {
    service.addGameScore(500);
    service.addGameScore(1200);
    service.addGameScore(2000);

    const stats = service.getStats();
    expect(stats.wins).toBe(2);
  });
});

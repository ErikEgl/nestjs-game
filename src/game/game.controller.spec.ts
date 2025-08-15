import { GameController } from './game.controller';
import { MessageDto } from './dto/message.dto';
import { ShopItemDto } from './dto/shop-item.dto';
import { GameConfig } from './game.config';

describe('GameController', () => {
  let controller: GameController;
  let stats: any;
  let gameService: any;
  let msgStrategy: any;
  let purchaseStrategy: any;
  let decryptor: any;

  beforeEach(() => {
    stats = {
      addGameScore: jest.fn(),
      getStats: jest.fn().mockReturnValue({
        totalGames: 0,
        wins: 0,
        averageScore: 0,
        minScore: 0,
        maxScore: 0,
      }),
    };

    gameService = {
      startGame: jest.fn().mockResolvedValue({
        gameId: 'test-game',
        lives: 3,
        gold: 100,
        score: 0,
        level: 1,
        highScore: 0,
        turn: 0
      }),
      getMessages: jest.fn().mockResolvedValue([]),
      solveMessage: jest.fn().mockResolvedValue({
        lives: 3,
        gold: 100,
        score: 10,
        turn: 1
      }),
      getShopItems: jest.fn().mockResolvedValue([]),
      purchaseItem: jest.fn().mockResolvedValue({
        lives: 3,
        gold: 50,
        score: 0,
        turn: 1
      }),
    };

    msgStrategy = {
      selectBestMessage: jest.fn().mockReturnValue(null),
    };

    purchaseStrategy = {
      shouldPurchaseItem: jest.fn().mockReturnValue(null),
    };

    decryptor = {
      decrypt: jest.fn().mockImplementation((msg) => msg),
    };

    controller = new GameController(
      gameService,
      msgStrategy,
      purchaseStrategy,
      decryptor,
      stats
    );
  });

  it('should add score to stats when game completes with high score', async () => {
    
    gameService.startGame.mockResolvedValueOnce({
      gameId: 'g1',
      lives: 3,
      gold: 0,
      score: GameConfig.targetScore,
      level: 1,
      highScore: GameConfig.targetScore,
      turn: 0
    });

    const result = await controller.playGame();
    expect(result.success).toBe(true);
    expect(stats.addGameScore).toHaveBeenCalledWith(GameConfig.targetScore);
  }, 10000);

  it('should add score to stats when game ends with 0 lives', async () => {
    
    gameService.startGame.mockResolvedValueOnce({
      gameId: 'g1',
      lives: 0,
      gold: 0,
      score: 500,
      level: 1,
      highScore: 500,
      turn: 0
    });

    const result = await controller.playGame();
    expect(result.success).toBe(false);
    expect(stats.addGameScore).toHaveBeenCalledWith(500);
  }, 10000);

  it('should handle message processing when messages are available', async () => {
    const initialGameState = {
      gameId: 'g1',
      lives: 3,
      gold: 100,
      score: 0,
      level: 1,
      highScore: 0,
      turn: 0
    };

  
    const messages: MessageDto[] = [{
      adId: '1',
      message: 'Easy task',
      reward: 10,
      expiresIn: 5,
      encrypted: 0
    }];


    gameService.startGame.mockResolvedValueOnce(initialGameState);
    

    gameService.getMessages.mockResolvedValueOnce(messages);
    msgStrategy.selectBestMessage.mockReturnValueOnce(messages[0]);
    gameService.solveMessage.mockResolvedValueOnce({
      ...initialGameState,
      score: GameConfig.targetScore, 
      turn: 1
    });

    await controller.playGame();

    expect(gameService.getMessages).toHaveBeenCalled();
    expect(msgStrategy.selectBestMessage).toHaveBeenCalled();
    expect(gameService.solveMessage).toHaveBeenCalledWith('g1', '1');
  }, 10000); 

  it('should handle shop purchases when items are available', async () => {
    // Mock initial state with low lives
    const initialGameState = {
      gameId: 'g1',
      lives: 1,
      gold: 100,
      score: 0,
      level: 1,
      highScore: 0,
      turn: 0
    };

   
    const items: ShopItemDto[] = [{
      id: '1',
      name: 'Healing Potion',
      cost: 50
    }];

   
    gameService.startGame.mockResolvedValueOnce(initialGameState);
    
  
    gameService.getShopItems.mockResolvedValueOnce(items);
    purchaseStrategy.shouldPurchaseItem.mockReturnValueOnce(items[0]);
    gameService.purchaseItem.mockResolvedValueOnce({
      ...initialGameState,
      lives: 3,
      gold: 50,
      score: GameConfig.targetScore, 
      turn: 1
    });

    await controller.playGame();

    expect(gameService.getShopItems).toHaveBeenCalled();
    expect(purchaseStrategy.shouldPurchaseItem).toHaveBeenCalled();
    expect(gameService.purchaseItem).toHaveBeenCalledWith('g1', '1');
  }, 10000);
});
export interface MessageDto {
  adId: string;
  message: string;
  reward: number;
  expiresIn: number;
  encrypted?: number; 
}

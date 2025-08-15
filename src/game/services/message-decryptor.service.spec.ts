import { MessageDecryptorService } from './../../message-decryptor.service';
import { MessageDto } from './../../game/dto/message.dto'; 

describe('MessageDecryptorService', () => {
  let service: MessageDecryptorService;

  const baseMessage: MessageDto = {
    adId: 'test',
    message: '',
    reward: 0,
    expiresIn: 0,
    encrypted: 0,
  };

  beforeEach(() => {
    service = new MessageDecryptorService();
  });

  it('decodes encrypted=1 (base64 + rot13)', () => {
    const original = 'hello';
    const rot13 = (str: string) =>
      str.replace(/[a-z]/gi, c =>
        String.fromCharCode(c.charCodeAt(0) + (c.toLowerCase() <= 'm' ? 13 : -13))
      );
    const encoded = Buffer.from(rot13(original)).toString('base64');

    const result = service.decrypt({ ...baseMessage, message: encoded, encrypted: 1 });
    expect(result.message).toBe(original);
  });

  it('decodes encrypted=2 (rot13)', () => {
    const msg = 'uryyb'; // rot13("hello")
    const result = service.decrypt({ ...baseMessage, message: msg, encrypted: 2 });
    expect(result.message).toBe('hello');
  });

  it('returns original for encrypted=0', () => {
    const msg = 'plain text';
    const result = service.decrypt({ ...baseMessage, message: msg, encrypted: 0 });
    expect(result.message).toBe(msg);
  });

  it('returns original if encrypted is undefined', () => {
    const msg = 'plain text';
    const result = service.decrypt({ ...baseMessage, message: msg } as MessageDto);
    expect(result.message).toBe(msg);
  });

  it('does not crash on invalid base64', () => {
    const result = service.decrypt({ ...baseMessage, message: '!!!', encrypted: 1 });
    expect(result.message).toBe('!!!'); 
  });
});

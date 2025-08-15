import { Injectable } from '@nestjs/common';
import { MessageDto } from './game/dto/message.dto';

@Injectable()
export class MessageDecryptorService {
  decrypt(message: MessageDto): MessageDto {
    if (message.encrypted === 1) {
      // encrypted=1 - base64 + rot13
      let decoded = message.message;
      if (this.isBase64(decoded)) {
        decoded = this.tryBase64Decode(decoded);
      }
      decoded = this.decodeRot13(decoded);
      return { ...message, message: decoded, encrypted: 0 };
    } else if (message.encrypted === 2) {
      // encrypted=2 - rot13
      const decoded = this.decodeRot13(message.message);
      return { ...message, message: decoded, encrypted: 0 };
    }
    // encrypted=0 undefined
    return message;
  }

  private isBase64(str: string): boolean {
    
    if (!str || str.length === 0) return false;
    // base64 regex: length is a multiple of 4, base64 characters only
    if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(str)) {
      return false;
    }
    try {
      const decoded = Buffer.from(str, 'base64').toString('utf-8');
      return Buffer.from(decoded, 'utf-8').toString('base64').replace(/=+$/, '') === str.replace(/=+$/, '');
    } catch {
      return false;
    }
  }

  private tryBase64Decode(text: string): string {
    try {
      return Buffer.from(text, 'base64').toString('utf-8');
    } catch {
      return text;
    }
  }

  private decodeRot13(text: string): string {
    return text.replace(/[A-Za-z]/g, (c) =>
      String.fromCharCode(
        c.charCodeAt(0) + (c.toLowerCase() < 'n' ? 13 : -13)
      )
    );
  }
}

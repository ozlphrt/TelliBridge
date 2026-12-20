import type { AgreementProfile, Card, Suit } from './types';

export type RkcbResponseCode = '5C' | '5D' | '5H' | '5S';

export interface RkcbInterpretation {
  possibleKeyCards: number[];
  trumpQueen: 'yes' | 'no' | 'unknown';
  labelTr: string;
}

/**
 * Counts 0314 Roman Key Cards: the 4 Aces + the King of the agreed trump suit.
 * The trump Queen is NEVER counted as a key card.
 */
export function countKeyCards(cards: readonly Card[], trumpSuit: Suit): number {
  let count = 0;
  for (const card of cards) {
    if (card.rank === 'A') {
      count += 1;
    } else if (card.rank === 'K' && card.suit === trumpSuit) {
      count += 1;
    }
  }
  return count;
}

export function hasTrumpQueen(cards: readonly Card[], trumpSuit: Suit): boolean {
  return cards.some((card) => card.suit === trumpSuit && card.rank === 'Q');
}

/**
 * Base 0314 RKCB responses (no interference, spades agreed):
 * 5C = 0 or 3, 5D = 1 or 4, 5H = 2 without Q, 5S = 2 with Q.
 * 5NT is NOT part of this base response table.
 */
export function rkcb0314Response(keyCards: number, hasQueen: boolean): RkcbResponseCode {
  if (!Number.isInteger(keyCards) || keyCards < 0 || keyCards > 5) {
    throw new Error(`Geçersiz anahtar kart sayısı: ${keyCards}`);
  }
  if (keyCards === 0 || keyCards === 3) return '5C';
  if (keyCards === 1 || keyCards === 4) return '5D';
  if (keyCards === 2) return hasQueen ? '5S' : '5H';
  // 5 key cards edge case wraps to 1/4 step? In practice impossible when partner asks 4NT.
  throw new Error(`5 anahtar kart ile standart 0314 cevabı tanımsızdır.`);
}

export function interpretRkcb0314Response(callCode: string): RkcbInterpretation {
  switch (callCode) {
    case '5C':
      return {
        possibleKeyCards: [0, 3],
        trumpQueen: 'unknown',
        labelTr: '0 veya 3 anahtar kart',
      };
    case '5D':
      return {
        possibleKeyCards: [1, 4],
        trumpQueen: 'unknown',
        labelTr: '1 veya 4 anahtar kart',
      };
    case '5H':
      return {
        possibleKeyCards: [2],
        trumpQueen: 'no',
        labelTr: '2 anahtar kart, koz damı YOK',
      };
    case '5S':
      return {
        possibleKeyCards: [2],
        trumpQueen: 'yes',
        labelTr: '2 anahtar kart, koz damı VAR',
      };
    default:
      throw new Error(`Standart 0314 RKCB cevap tablosunda olmayan çağrı: ${callCode}`);
  }
}

export function canStopAtFiveSpades(responseCall: string): boolean {
  return responseCall === '5C' || responseCall === '5D' || responseCall === '5H' || responseCall === '5S';
}

export function isQuantitative4NT(profile: AgreementProfile): boolean {
  return profile.fourNtMeaning === 'quantitative';
}

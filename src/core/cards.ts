import type { BidCall, Call, Card, Deal, Rank, Seat, Strain, Suit, Vulnerability } from './types';

export const SUIT_ORDER: readonly Suit[] = ['S', 'H', 'D', 'C'];
export const RANK_ORDER: readonly Rank[] = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
export const STRAIN_ORDER: readonly Strain[] = ['C', 'D', 'H', 'S', 'NT'];
export const SEAT_ORDER: readonly Seat[] = ['N', 'E', 'S', 'W'];

export const SUIT_META: Record<Suit, { symbol: string; nameTr: string; isRed: boolean; className: string }> = {
  S: { symbol: '♠', nameTr: 'Pik', isRed: false, className: 'suit-spade' },
  H: { symbol: '♥', nameTr: 'Kör', isRed: true, className: 'suit-heart' },
  D: { symbol: '♦', nameTr: 'Karo', isRed: true, className: 'suit-diamond' },
  C: { symbol: '♣', nameTr: 'Sinek', isRed: false, className: 'suit-club' },
};

export const SEAT_LABEL_TR: Record<Seat, string> = {
  N: 'Kuzey',
  E: 'Doğu',
  S: 'Güney',
  W: 'Batı',
};

export const VULNERABILITY_LABEL_TR: Record<Vulnerability, string> = {
  None: 'Kimse zonda değil (Beyaz)',
  NS: 'Kuzey-Güney zonda (Kırmızı) • Doğu-Batı zonsuz (Beyaz)',
  EW: 'Doğu-Batı zonda (Kırmızı) • Kuzey-Güney zonsuz (Beyaz)',
  Both: 'Herkes zonda (Kırmızı)',
};

const HCP_MAP: Record<Rank, number> = {
  A: 4,
  K: 3,
  Q: 2,
  J: 1,
  T: 0,
  '9': 0,
  '8': 0,
  '7': 0,
  '6': 0,
  '5': 0,
  '4': 0,
  '3': 0,
  '2': 0,
};

export function cardHcp(card: Card): number {
  return HCP_MAP[card.rank];
}

export function handHcp(cards: readonly Card[]): number {
  return cards.reduce((sum, card) => sum + cardHcp(card), 0);
}

export function handShapeTuple(cards: readonly Card[]): [number, number, number, number] {
  let s = 0;
  let h = 0;
  let d = 0;
  let c = 0;
  for (const card of cards) {
    if (card.suit === 'S') s += 1;
    else if (card.suit === 'H') h += 1;
    else if (card.suit === 'D') d += 1;
    else c += 1;
  }
  return [s, h, d, c];
}

export function handShape(cards: readonly Card[]): string {
  return handShapeTuple(cards).join('-');
}

export function sortHand(cards: readonly Card[]): Card[] {
  return [...cards].sort((a, b) => {
    const suitDiff = SUIT_ORDER.indexOf(a.suit) - SUIT_ORDER.indexOf(b.suit);
    if (suitDiff !== 0) return suitDiff;
    return RANK_ORDER.indexOf(a.rank) - RANK_ORDER.indexOf(b.rank);
  });
}

export function groupHandBySuit(cards: readonly Card[]): Record<Suit, Card[]> {
  const sorted = sortHand(cards);
  const grouped: Record<Suit, Card[]> = { S: [], H: [], D: [], C: [] };
  for (const card of sorted) {
    grouped[card.suit].push(card);
  }
  return grouped;
}

export function formatRankTr(rank: Rank): string {
  if (rank === 'T') return '10';
  if (rank === 'A') return 'A';
  if (rank === 'K') return 'K';
  if (rank === 'Q') return 'Q';
  if (rank === 'J') return 'J';
  return rank;
}

export function rankAriaTr(rank: Rank): string {
  switch (rank) {
    case 'A':
      return 'As';
    case 'K':
      return 'Papaz';
    case 'Q':
      return 'Dam';
    case 'J':
      return 'Vale';
    case 'T':
      return 'Onlu';
    default:
      return rank;
  }
}

export function parseCardCode(code: string): Card {
  const suit = code[0] as Suit;
  const rank = code.slice(1) as Rank;
  if (!SUIT_ORDER.includes(suit) || !RANK_ORDER.includes(rank)) {
    throw new Error(`Geçersiz kart kodu: ${code}`);
  }
  return { suit, rank };
}

export function cardsFromCodes(codes: readonly string[]): Card[] {
  return codes.map(parseCardCode);
}

export function cardKey(card: Card): string {
  return `${card.suit}${card.rank}`;
}

export function parseCallCode(code: string): Call {
  const normalized = code.trim();
  if (normalized === 'Pass' || normalized === 'Pas' || normalized === 'P') {
    return { type: 'pass' };
  }
  if (normalized === 'X' || normalized === 'D' || normalized === 'Double') {
    return { type: 'double' };
  }
  if (normalized === 'XX' || normalized === 'R' || normalized === 'Redouble') {
    return { type: 'redouble' };
  }
  const match = /^([1-7])(C|D|H|S|NT|SA|♣|♦|♥|♠)$/i.exec(normalized);
  if (!match) {
    throw new Error(`Geçersiz çağrı kodu: ${code}`);
  }
  const level = Number(match[1]) as BidCall['level'];
  const rawStrain = match[2]!.toUpperCase();
  let strain: Strain;
  if (rawStrain === 'C' || rawStrain === '♣') strain = 'C';
  else if (rawStrain === 'D' || rawStrain === '♦') strain = 'D';
  else if (rawStrain === 'H' || rawStrain === '♥') strain = 'H';
  else if (rawStrain === 'S' || rawStrain === '♠') strain = 'S';
  else strain = 'NT';
  return { type: 'bid', level, strain };
}

export function formatCallCode(call: Call): string {
  if (call.type === 'pass') return 'Pass';
  if (call.type === 'double') return 'X';
  if (call.type === 'redouble') return 'XX';
  return `${call.level}${call.strain}`;
}

export function formatCallTr(callOrCode: Call | string): string {
  const call = typeof callOrCode === 'string' ? parseCallCode(callOrCode) : callOrCode;
  if (call.type === 'pass') return 'Pas';
  if (call.type === 'double') return 'Kontr';
  if (call.type === 'redouble') return 'Sürkontr';
  if (call.strain === 'NT') return `${call.level}SA`;
  return `${call.level}${SUIT_META[call.strain].symbol}`;
}

export function formatCallAriaTr(callOrCode: Call | string): string {
  const call = typeof callOrCode === 'string' ? parseCallCode(callOrCode) : callOrCode;
  if (call.type === 'pass') return 'Pas';
  if (call.type === 'double') return 'Kontr';
  if (call.type === 'redouble') return 'Sürkontr';
  if (call.strain === 'NT') return `${call.level} Sanzatu (SA)`;
  return `${call.level} ${SUIT_META[call.strain].nameTr}`;
}

export interface DealValidationResult {
  valid: boolean;
  errors: string[];
  totalHcp: number;
  hcpBySeat: Record<Seat, number>;
  shapeBySeat: Record<Seat, string>;
}

export function validateDeal(deal: Deal): DealValidationResult {
  const errors: string[] = [];
  const seen = new Set<string>();
  const hcpBySeat: Record<Seat, number> = { N: 0, E: 0, S: 0, W: 0 };
  const shapeBySeat: Record<Seat, string> = { N: '', E: '', S: '', W: '' };
  let totalCards = 0;
  let totalHcp = 0;

  for (const seat of SEAT_ORDER) {
    const hand = deal.hands[seat];
    if (!Array.isArray(hand)) {
      errors.push(`${seat} koltuğu için el dizisi eksik.`);
      continue;
    }
    if (hand.length !== 13) {
      errors.push(`${seat} koltuğunda 13 yerine ${hand.length} kart var.`);
    }
    for (const card of hand) {
      if (!SUIT_ORDER.includes(card.suit) || !RANK_ORDER.includes(card.rank)) {
        errors.push(`${seat} koltuğunda geçersiz kart: ${JSON.stringify(card)}`);
        continue;
      }
      const key = cardKey(card);
      if (seen.has(key)) {
        errors.push(`Yinelenen kart tespit edildi: ${key}`);
      } else {
        seen.add(key);
      }
      totalCards += 1;
    }
    const hcp = handHcp(hand);
    hcpBySeat[seat] = hcp;
    shapeBySeat[seat] = handShape(hand);
    totalHcp += hcp;
  }

  if (totalCards !== 52) {
    errors.push(`Toplam kart sayısı 52 olmalı, bulunan: ${totalCards}.`);
  }
  if (seen.size !== 52) {
    errors.push(`Benzersiz kart sayısı 52 olmalı, bulunan: ${seen.size}.`);
  }
  if (totalHcp !== 40) {
    errors.push(`Toplam HCP 40 olmalı, bulunan: ${totalHcp}.`);
  }

  return {
    valid: errors.length === 0,
    errors,
    totalHcp,
    hcpBySeat,
    shapeBySeat,
  };
}

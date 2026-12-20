import { formatCallCode, parseCallCode, STRAIN_ORDER } from './cards';
import type { AuctionCall, BidCall, Call, FinalContract, Multiplier, Seat, Side } from './types';

export function nextSeat(seat: Seat): Seat {
  switch (seat) {
    case 'N':
      return 'E';
    case 'E':
      return 'S';
    case 'S':
      return 'W';
    case 'W':
      return 'N';
  }
}

export function seatSide(seat: Seat): Side {
  return seat === 'N' || seat === 'S' ? 'NS' : 'EW';
}

export function bidRank(bid: BidCall): number {
  return (bid.level - 1) * 5 + STRAIN_ORDER.indexOf(bid.strain);
}

export interface AuctionDerivedState {
  status: 'in_progress' | 'completed' | 'passed_out';
  nextSeat: Seat | null;
  lastBid: { seat: Seat; bid: BidCall; side: Side } | null;
  multiplier: Multiplier;
  finalContract: FinalContract | null;
}

export interface AuctionValidationResult {
  valid: boolean;
  errors: string[];
  state: AuctionDerivedState;
}

export function validateAuction(dealer: Seat, calls: readonly AuctionCall[]): AuctionValidationResult {
  const errors: string[] = [];
  let expectedSeat: Seat = dealer;
  let lastBid: { seat: Seat; bid: BidCall; side: Side } | null = null;
  let multiplier: Multiplier = 1;
  let doubledBySide: Side | null = null;
  let consecutivePasses = 0;
  let finished: 'in_progress' | 'completed' | 'passed_out' = 'in_progress';
  const firstBidderBySideAndStrain = new Map<string, Seat>();

  for (let i = 0; i < calls.length; i++) {
    const entry = calls[i]!;
    if (finished !== 'in_progress') {
      errors.push(`İhale bittikten sonra çağrı yapılamaz (indeks ${i}: ${formatCallCode(entry.call)}).`);
      continue;
    }

    if (entry.seat !== expectedSeat) {
      errors.push(`Sıra hatası (indeks ${i}): beklenen ${expectedSeat}, gelen ${entry.seat}.`);
    }

    const side = seatSide(entry.seat);
    const call: Call = entry.call;

    if (call.type === 'pass') {
      consecutivePasses += 1;
      if (lastBid === null && consecutivePasses === 4) {
        finished = 'passed_out';
      } else if (lastBid !== null && consecutivePasses === 3) {
        finished = 'completed';
      }
    } else if (call.type === 'bid') {
      if (lastBid !== null && bidRank(call) <= bidRank(lastBid.bid)) {
        errors.push(
          `Çağrı yükselmeli (indeks ${i}): ${formatCallCode(call)}, ${formatCallCode(lastBid.bid)} çağrısından yüksek değil.`,
        );
      }
      lastBid = { seat: entry.seat, bid: call, side };
      multiplier = 1;
      doubledBySide = null;
      consecutivePasses = 0;

      const mapKey = `${side}:${call.strain}`;
      if (!firstBidderBySideAndStrain.has(mapKey)) {
        firstBidderBySideAndStrain.set(mapKey, entry.seat);
      }
    } else if (call.type === 'double') {
      if (lastBid === null || lastBid.side === side || multiplier !== 1) {
        errors.push(`Geçersiz kontr (indeks ${i}, koltuk ${entry.seat}).`);
      } else {
        multiplier = 2;
        doubledBySide = side;
        consecutivePasses = 0;
      }
    } else if (call.type === 'redouble') {
      if (lastBid === null || multiplier !== 2 || doubledBySide === side) {
        errors.push(`Geçersiz sürkontr (indeks ${i}, koltuk ${entry.seat}).`);
      } else {
        multiplier = 4;
        consecutivePasses = 0;
      }
    }

    expectedSeat = nextSeat(entry.seat);
  }

  let finalContract: FinalContract | null = null;
  if (finished === 'completed' && lastBid !== null) {
    const declarer = firstBidderBySideAndStrain.get(`${lastBid.side}:${lastBid.bid.strain}`) ?? lastBid.seat;
    finalContract = {
      level: lastBid.bid.level,
      strain: lastBid.bid.strain,
      multiplier,
      declarer,
      openingLeader: nextSeat(declarer),
      side: lastBid.side,
    };
  }

  return {
    valid: errors.length === 0,
    errors,
    state: {
      status: finished,
      nextSeat: finished === 'in_progress' ? expectedSeat : null,
      lastBid,
      multiplier,
      finalContract,
    },
  };
}

export function deriveAuctionState(dealer: Seat, calls: readonly AuctionCall[]): AuctionDerivedState {
  const result = validateAuction(dealer, calls);
  if (!result.valid) {
    throw new Error(`Geçersiz ihale: ${result.errors.join(' ')}`);
  }
  return result.state;
}

export function projectContract(
  dealer: Seat,
  auctionPrefix: readonly AuctionCall[],
  candidateCall: Call | string,
): FinalContract {
  const prefixState = deriveAuctionState(dealer, auctionPrefix);
  if (prefixState.status !== 'in_progress' || prefixState.nextSeat === null) {
    throw new Error('İhale zaten tamamlanmış; yeni çağrı eklenemez.');
  }
  const parsed = typeof candidateCall === 'string' ? parseCallCode(candidateCall) : candidateCall;
  const actor = prefixState.nextSeat;
  const extended: AuctionCall[] = [...auctionPrefix, { seat: actor, call: parsed }];

  // Count consecutive trailing passes so 'Pass' appends only the exact passes needed to close the contract.
  let trailingPasses = 0;
  for (let i = extended.length - 1; i >= 0; i--) {
    if (extended[i]!.call.type === 'pass') trailingPasses += 1;
    else break;
  }

  let cursor = nextSeat(actor);
  while (trailingPasses < 3) {
    extended.push({ seat: cursor, call: { type: 'pass' } });
    cursor = nextSeat(cursor);
    trailingPasses += 1;
  }

  const derived = deriveAuctionState(dealer, extended);
  if (derived.status !== 'completed' || !derived.finalContract) {
    throw new Error(`Aday çağrı (${formatCallCode(parsed)}) geçerli bir final kontrat üretmedi.`);
  }
  return derived.finalContract;
}

export function partnerSeat(seat: Seat): Seat {
  switch (seat) {
    case 'N':
      return 'S';
    case 'S':
      return 'N';
    case 'E':
      return 'W';
    case 'W':
      return 'E';
  }
}

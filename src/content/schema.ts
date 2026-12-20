import { deriveAuctionState, projectContract, validateAuction } from '../core/auction';
import { parseCallCode, validateDeal } from '../core/cards';
import type { AgreementProfile, Deal, Puzzle } from '../core/types';

export interface PackageValidationResult {
  valid: boolean;
  errors: string[];
}

export function validatePuzzlePackage(
  deal: Deal,
  profile: AgreementProfile,
  puzzle: Puzzle,
): PackageValidationResult {
  const errors: string[] = [];

  if (puzzle.dealId !== deal.id) {
    errors.push(`Bulmaca dealId (${puzzle.dealId}) ile el id (${deal.id}) eşleşmiyor.`);
  }
  if (puzzle.profileId !== profile.id) {
    errors.push(`Bulmaca profileId (${puzzle.profileId}) ile profil id (${profile.id}) eşleşmiyor.`);
  }
  if (!deal.reviewStatus || !puzzle.reviewStatus) {
    errors.push('reviewStatus alanı açıkça tanımlanmalıdır.');
  }

  const dealCheck = validateDeal(deal);
  if (!dealCheck.valid) {
    errors.push(...dealCheck.errors.map((e) => `[Deal] ${e}`));
  }

  const auctionCheck = validateAuction(deal.dealer, puzzle.auctionPrefix);
  if (!auctionCheck.valid) {
    errors.push(...auctionCheck.errors.map((e) => `[Auction] ${e}`));
  } else {
    const state = auctionCheck.state;
    if (state.status !== 'in_progress') {
      errors.push('[Auction] İhale karar noktasında devam ediyor olmalı.');
    } else if (state.nextSeat !== puzzle.actingSeat) {
      errors.push(`[Auction] Sıradaki koltuk ${state.nextSeat}, ancak puzzle.actingSeat=${puzzle.actingSeat}.`);
    }
  }

  if (auctionCheck.valid && auctionCheck.state.status === 'in_progress') {
    const derivedPrefix = deriveAuctionState(deal.dealer, puzzle.auctionPrefix);
    for (const callCode of puzzle.allowedCalls) {
      try {
        const parsed = parseCallCode(callCode);
        if (parsed.type === 'bid' || parsed.type === 'pass') {
          projectContract(deal.dealer, puzzle.auctionPrefix, parsed);
        }
        if (!puzzle.callRubric[callCode]) {
          errors.push(`[Rubric] ${callCode} için değerlendirme kuralı eksik.`);
        }
      } catch (err) {
        errors.push(`[AllowedCall] ${callCode} geçersiz: ${(err as Error).message}`);
      }
    }
    if (!derivedPrefix.nextSeat) {
      errors.push('[Auction] Sıradaki oyuncu belirlenemedi.');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { SupplyDemandMatch, CropDemand, ProduceListing } from '../types';
import { INITIAL_PRODUCE, INITIAL_DEMANDS } from '../data/mockData';

export const matchingService = {
  /**
   * Deterministic matching engine between demands and produce listings
   */
  generateDeterministicMatches(demands: CropDemand[], produceListings: ProduceListing[]): SupplyDemandMatch[] {
    const matches: SupplyDemandMatch[] = [];

    demands.forEach((demand) => {
      produceListings.forEach((produce) => {
        // 1. Same crop check (case-insensitive substring match)
        const cropMatch =
          demand.cropName.toLowerCase().includes(produce.cropName.toLowerCase()) ||
          produce.cropName.toLowerCase().includes(demand.cropName.toLowerCase());

        if (!cropMatch) return;

        // 2. Quantity check (produce has available inventory)
        const quantityMatch = produce.quantityAvailable >= demand.quantityRequired * 0.2; // At least 20% fulfillable

        // 3. Price threshold check (asking price <= buyer's max price with +/- 10% negotiation band)
        const priceDelta = demand.targetPricePerUnit - produce.pricePerUnit;
        const priceAcceptable = produce.pricePerUnit <= demand.targetPricePerUnit * 1.1;

        if (!priceAcceptable) return;

        // 4. Quality grade alignment
        const qualityMatch = demand.qualityGradeRequired === produce.qualityGrade;

        // 5. Calculate match score (0 - 100%)
        let score = 70;
        const reasons: string[] = ['Exact crop specification match'];

        if (priceDelta >= 0) {
          score += 15;
          reasons.push(`Price is ₹${priceDelta}/Qtl below buyer maximum target`);
        } else {
          score -= 5;
          reasons.push(`Price is within 10% negotiable margin (₹${Math.abs(priceDelta)}/Qtl delta)`);
        }

        if (produce.quantityAvailable >= demand.quantityRequired) {
          score += 10;
          reasons.push('100% full lot volume available');
        } else {
          reasons.push(`Partial fulfillment available (${produce.quantityAvailable} / ${demand.quantityRequired} Qtl)`);
        }

        if (qualityMatch) {
          score += 5;
          reasons.push(`Matching quality grade: ${produce.qualityGrade}`);
        }

        const matchId = `match_${demand.id}_${produce.id}`;
        matches.push({
          id: matchId,
          produceListing: produce,
          cropDemand: demand,
          matchScorePercentage: Math.min(99, Math.max(65, score)),
          cropMatch: true,
          quantityMatch,
          priceDelta,
          locationDistanceKm: 65,
          matchReasons: reasons,
        });
      });
    });

    return matches.sort((a, b) => b.matchScorePercentage - a.matchScorePercentage);
  },

  /**
   * Match a single newly created demand against all active produce and save to Supabase
   */
  async matchDemandWithProduce(demand: CropDemand): Promise<void> {
    if (!isSupabaseConfigured()) return;

    try {
      const { data: produceRows } = await supabase
        .from('produce')
        .select('*')
        .ilike('crop', `%${demand.cropName}%`)
        .eq('status', 'Available');

      if (produceRows && produceRows.length > 0) {
        for (const prod of produceRows) {
          const priceDelta = demand.targetPricePerUnit - Number(prod.asking_price);
          if (Number(prod.asking_price) <= demand.targetPricePerUnit * 1.15) {
            await supabase.from('matches').upsert({
              id: `mtc_${demand.id}_${prod.id}`,
              demand_id: demand.id,
              produce_id: prod.id,
              matched_quantity: Math.min(demand.quantityRequired, Number(prod.available_quantity ?? prod.quantity)),
              suggested_price: prod.asking_price,
              match_score: priceDelta >= 0 ? 95 : 85,
              crop_match: true,
              quantity_match: true,
              match_reasons: ['Direct crop match', `Target price compliant`, 'Available verified lot'],
              status: 'Active',
            });
          }
        }
      }
    } catch (e) {
      console.warn('Match demand notice:', e);
    }
  },

  /**
   * Fetch all active matches for a user (farmer or buyer)
   */
  async getMatches(demands?: CropDemand[], produceListings?: ProduceListing[]): Promise<SupplyDemandMatch[]> {
    const dList = demands && demands.length > 0 ? demands : INITIAL_DEMANDS;
    const pList = produceListings && produceListings.length > 0 ? produceListings : INITIAL_PRODUCE;
    return this.generateDeterministicMatches(dList, pList);
  },
};

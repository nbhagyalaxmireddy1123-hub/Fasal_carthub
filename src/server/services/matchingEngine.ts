export interface SupplyItem {
  id: string;
  farmerId: string;
  crop: string;
  cropName?: string;
  variety?: string;
  quantity: number;
  availableQuantity: number;
  quality: string;
  qualityGrade?: string;
  askingPrice: number;
  pricePerUnit?: number;
  location: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  harvestDate?: string;
  status?: string;
}

export interface DemandItem {
  id: string;
  buyerId: string;
  crop: string;
  cropName?: string;
  variety?: string;
  quantity: number;
  quantityRequired?: number;
  quality: string;
  qualityGradeRequired?: string;
  targetPrice: number;
  targetPricePerUnit?: number;
  deliveryLocation: {
    villageOrCity?: string;
    cityOrDistrict?: string;
    district?: string;
    state: string;
    pincode?: string;
  };
  deadline?: string;
  status?: string;
}

export interface MatchResult {
  id: string;
  produceId: string;
  demandId: string;
  produceListing: any;
  cropDemand: any;
  matchScorePercentage: number;
  cropMatch: boolean;
  qualityMatch: boolean;
  quantityMatch: boolean;
  priceDelta: number;
  locationDistanceKm: number;
  matchReasons: string[];
}

/**
 * Deterministic Multi-Factor Agricultural Matching Engine
 * PRD Weights: Crop 40%, Quality 20%, Price 20%, Quantity 10%, Location 10%
 */
export function calculateSmartMatches(
  produceList: SupplyItem[],
  demandList: DemandItem[]
): MatchResult[] {
  const matches: MatchResult[] = [];

  for (const demand of demandList) {
    if (demand.status === 'FULFILLED' || demand.status === 'EXPIRED' || demand.status === 'CANCELLED' || demand.status === 'Fulfilled') {
      continue;
    }

    const demandCrop = (demand.crop || demand.cropName || '').toLowerCase().trim();
    const demandQuality = (demand.quality || demand.qualityGradeRequired || 'Grade A').toUpperCase();
    const demandTargetPrice = demand.targetPrice || demand.targetPricePerUnit || 2500;
    const demandQty = demand.quantity || demand.quantityRequired || 100;
    const demandState = (demand.deliveryLocation?.state || '').toLowerCase();
    const demandDistrict = (demand.deliveryLocation?.cityOrDistrict || demand.deliveryLocation?.district || '').toLowerCase();

    for (const supply of produceList) {
      if (supply.status === 'SOLD' || supply.status === 'Sold Out' || supply.status === 'INACTIVE') {
        continue;
      }

      const supplyQty = supply.availableQuantity !== undefined ? supply.availableQuantity : supply.quantity;
      if (supplyQty <= 0) continue;

      const supplyCrop = (supply.crop || supply.cropName || '').toLowerCase().trim();
      const supplyQuality = (supply.quality || supply.qualityGrade || 'Grade A').toUpperCase();
      const supplyPrice = supply.askingPrice || supply.pricePerUnit || 2400;
      const supplyState = (supply.location?.state || '').toLowerCase();
      const supplyDistrict = (supply.location?.district || supply.location?.villageOrCity || '').toLowerCase();

      // 1. Crop Match (40%)
      let cropScore = 0;
      let isCropMatched = false;
      if (supplyCrop === demandCrop || supplyCrop.includes(demandCrop) || demandCrop.includes(supplyCrop)) {
        cropScore = 40;
        isCropMatched = true;
      } else {
        // Fallback partial matching
        const wordsA = demandCrop.split(/\s+/);
        const hasCommon = wordsA.some((w) => w.length > 3 && supplyCrop.includes(w));
        if (hasCommon) {
          cropScore = 25;
          isCropMatched = true;
        }
      }

      if (!isCropMatched) continue;

      const matchReasons: string[] = [`Crop match: ${supply.crop || supply.cropName}`];

      // 2. Quality Match (20%)
      let qualityScore = 0;
      let isQualityMatched = false;
      if (supplyQuality === demandQuality) {
        qualityScore = 20;
        isQualityMatched = true;
        matchReasons.push(`Exact quality match: ${supplyQuality}`);
      } else if (
        (demandQuality === 'GRADE B' && supplyQuality === 'GRADE A') ||
        (demandQuality === 'STANDARD' && supplyQuality.includes('GRADE A'))
      ) {
        qualityScore = 18;
        isQualityMatched = true;
        matchReasons.push(`Superior quality offered: ${supplyQuality}`);
      } else {
        qualityScore = 10;
        matchReasons.push(`Acceptable grade variance: ${supplyQuality}`);
      }

      // 3. Price Match (20%)
      let priceScore = 0;
      const priceDelta = demandTargetPrice - supplyPrice;
      if (priceDelta >= 0) {
        priceScore = 20;
        matchReasons.push(`Within budget: Target ₹${demandTargetPrice} vs Asking ₹${supplyPrice}`);
      } else if (Math.abs(priceDelta) <= 150) {
        priceScore = 14;
        matchReasons.push(`Competitive price margin (₹${Math.abs(priceDelta)}/Qtl delta)`);
      } else if (Math.abs(priceDelta) <= 300) {
        priceScore = 8;
      } else {
        priceScore = 2;
      }

      // 4. Quantity Match (10%)
      let quantityScore = 0;
      let isQuantityMatched = false;
      if (supplyQty >= demandQty) {
        quantityScore = 10;
        isQuantityMatched = true;
        matchReasons.push(`100% volume satisfied (${supplyQty} Qtl available vs ${demandQty} Qtl needed)`);
      } else if (supplyQty >= demandQty * 0.5) {
        quantityScore = 6;
        isQuantityMatched = true;
        matchReasons.push(`Partial batch available (${supplyQty} Qtl available)`);
      } else {
        quantityScore = 3;
      }

      // 5. Location Match (10%)
      let locationScore = 0;
      let distanceKm = 450;
      if (supplyState && demandState && supplyState === demandState) {
        if (supplyDistrict && demandDistrict && supplyDistrict === demandDistrict) {
          locationScore = 10;
          distanceKm = 35;
          matchReasons.push(`Local mandi proximity (${supplyDistrict}, ~35 km)`);
        } else {
          locationScore = 8;
          distanceKm = 140;
          matchReasons.push(`Intra-state corridor (${supplyState}, ~140 km)`);
        }
      } else {
        locationScore = 4;
        distanceKm = 520;
      }

      const totalScore = Math.min(99, cropScore + qualityScore + priceScore + quantityScore + locationScore);

      matches.push({
        id: `match_${demand.id}_${supply.id}`,
        produceId: supply.id,
        demandId: demand.id,
        produceListing: supply,
        cropDemand: demand,
        matchScorePercentage: totalScore,
        cropMatch: true,
        qualityMatch: isQualityMatched,
        quantityMatch: isQuantityMatched,
        priceDelta,
        locationDistanceKm: distanceKm,
        matchReasons,
      });
    }
  }

  return matches.sort((a, b) => b.matchScorePercentage - a.matchScorePercentage);
}

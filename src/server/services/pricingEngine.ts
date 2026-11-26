export interface PricingCalculationInput {
  cropName: string;
  modalMandiPrice: number;
  offeredBuyerPrice: number;
  quantityQuintals: number;
  distanceKm?: number;
  logisticsRatePerKmPerQtl?: number;
}

export interface PricingCalculationResult {
  cropName: string;
  quantityQuintals: number;
  modalMandiPrice: number;
  offeredBuyerPrice: number;
  traditionalApmcCommission: number; // e.g. 18% loss through arhatiyas
  traditionalFarmerNetRealization: number;
  fasalcartGrossTradeValue: number;
  estimatedLogisticsCost: number;
  fasalcartNetFarmerRealization: number;
  extraFarmerGainINR: number;
  percentageGain: number;
  zeroCommissionSavedINR: number;
}

/**
 * Transparent Farmer Realization & Price Engine
 * As specified in PRD Section 10 & 16:
 * Relevant Market Price + Buyer Price - Estimated Logistics Cost = Estimated Farmer Net Realization
 */
export function calculateFarmerRealization(
  input: PricingCalculationInput
): PricingCalculationResult {
  const {
    cropName,
    modalMandiPrice,
    offeredBuyerPrice,
    quantityQuintals,
    distanceKm = 120,
    logisticsRatePerKmPerQtl = 0.85,
  } = input;

  const grossTradeValue = offeredBuyerPrice * quantityQuintals;
  const traditionalApmcGross = modalMandiPrice * quantityQuintals;
  
  // Traditional Mandi deductions: 8-12% trader commission + 6% weighing/loading/unauthorized deductions ~ 18%
  const traditionalCommissionRate = 0.18;
  const traditionalApmcCommission = Math.round(traditionalApmcGross * traditionalCommissionRate);
  const traditionalFarmerNetRealization = traditionalApmcGross - traditionalApmcCommission;

  // FasalCart Direct Trade: 0% trader commission. Direct farm-gate pickup.
  const estimatedLogisticsCost = Math.round(distanceKm * logisticsRatePerKmPerQtl * quantityQuintals);
  const fasalcartNetFarmerRealization = grossTradeValue - estimatedLogisticsCost;
  
  const extraFarmerGainINR = Math.max(0, fasalcartNetFarmerRealization - traditionalFarmerNetRealization);
  const percentageGain = traditionalFarmerNetRealization > 0
    ? Number(((extraFarmerGainINR / traditionalFarmerNetRealization) * 100).toFixed(1))
    : 22.5;

  return {
    cropName,
    quantityQuintals,
    modalMandiPrice,
    offeredBuyerPrice,
    traditionalApmcCommission,
    traditionalFarmerNetRealization,
    fasalcartGrossTradeValue: grossTradeValue,
    estimatedLogisticsCost,
    fasalcartNetFarmerRealization,
    extraFarmerGainINR,
    percentageGain,
    zeroCommissionSavedINR: traditionalApmcCommission,
  };
}

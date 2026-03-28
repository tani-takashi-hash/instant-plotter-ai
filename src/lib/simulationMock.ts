import type {
  ConstructionCost,
  Deduction,
  FloorPlan,
  FloorPlanType,
  FloorUnit,
  SimulationInput,
  SimulationResult,
  StructureType,
  ZoningType,
} from "@/types/simulation";
import { FLOOR_PLAN_TYPE_INFO } from "@/types/simulation";

interface ZoningLimits {
  floorAreaRatio: number;
  buildingCoverageRatio: number;
  roadFarCoefficient: number;
}

const ZONING_LIMITS: Record<ZoningType, ZoningLimits> = {
  first_low_rise: { floorAreaRatio: 100, buildingCoverageRatio: 60, roadFarCoefficient: 40 },
  second_low_rise: { floorAreaRatio: 150, buildingCoverageRatio: 60, roadFarCoefficient: 40 },
  first_mid_high_rise: { floorAreaRatio: 300, buildingCoverageRatio: 60, roadFarCoefficient: 40 },
  second_mid_high_rise: { floorAreaRatio: 300, buildingCoverageRatio: 60, roadFarCoefficient: 40 },
  first_residential: { floorAreaRatio: 400, buildingCoverageRatio: 60, roadFarCoefficient: 40 },
  second_residential: { floorAreaRatio: 400, buildingCoverageRatio: 60, roadFarCoefficient: 40 },
  quasi_residential: { floorAreaRatio: 400, buildingCoverageRatio: 80, roadFarCoefficient: 40 },
  neighborhood_commercial: { floorAreaRatio: 400, buildingCoverageRatio: 80, roadFarCoefficient: 60 },
  commercial: { floorAreaRatio: 800, buildingCoverageRatio: 80, roadFarCoefficient: 60 },
  quasi_industrial: { floorAreaRatio: 400, buildingCoverageRatio: 60, roadFarCoefficient: 60 },
  industrial: { floorAreaRatio: 400, buildingCoverageRatio: 60, roadFarCoefficient: 60 },
  exclusive_industrial: { floorAreaRatio: 400, buildingCoverageRatio: 60, roadFarCoefficient: 60 },
};

const COST_PER_SQM: Record<Exclude<StructureType, "auto">, number> = {
  wood: 25,
  steel: 35,
  rc: 45,
};

function generateFloorPlans(
  floors: number,
  totalUnits: number,
  floorPlanType: FloorPlanType,
): FloorPlan[] {
  const unitsPerFloor = Math.ceil(totalUnits / floors);
  const cols = Math.min(unitsPerFloor, 4);
  const rows = Math.ceil(unitsPerFloor / cols);
  const area = FLOOR_PLAN_TYPE_INFO[floorPlanType].avgArea;

  return Array.from({ length: floors }, (_, i) => {
    const floorNumber = i + 1;
    const remainingUnits = totalUnits - i * unitsPerFloor;
    const thisFloorUnits = Math.min(unitsPerFloor, remainingUnits);

    const units: FloorUnit[] = Array.from({ length: thisFloorUnits }, (_, j) => ({
      id: `${floorNumber}-${j + 1}`,
      col: j % cols,
      row: Math.floor(j / cols),
      colSpan: 1,
      rowSpan: 1,
      type: floorPlanType,
      area,
    }));

    return {
      floor: floorNumber,
      units,
      gridCols: cols,
      gridRows: rows,
      totalArea: thisFloorUnits * area * 1.2,
    };
  });
}

export async function runSimulation(input: SimulationInput): Promise<SimulationResult> {
  await new Promise<void>((resolve) => setTimeout(resolve, 1800));

  const { land, regulatory } = input;
  const { landArea } = land;
  const limits = ZONING_LIMITS[regulatory.zoningType];

  const roadFarLimit = regulatory.roadWidth * limits.roadFarCoefficient;
  const effectiveFar = Math.min(limits.floorAreaRatio, roadFarLimit);

  const maxTotalFloorArea = Math.floor(landArea * (effectiveFar / 100));
  const maxBuildingArea = Math.floor(landArea * (limits.buildingCoverageRatio / 100));

  const unitArea = FLOOR_PLAN_TYPE_INFO[regulatory.floorPlanType].avgArea;
  const commonAreaRatio = 0.17;
  const netFloorArea = maxTotalFloorArea * (1 - commonAreaRatio);

  const maxUnits = Math.floor(netFloorArea / unitArea);

  const floors = Math.max(1, Math.ceil(maxTotalFloorArea / maxBuildingArea));

  const requiredParkingUnits = Math.max(
    0,
    Math.ceil(maxUnits * (regulatory.parkingObligationRate / 100)),
  );
  const parkingArea = requiredParkingUnits * regulatory.parkingAreaPerUnit;

  const commonAreaTotal = maxTotalFloorArea * commonAreaRatio;
  const elevatorArea = Math.min(maxTotalFloorArea * 0.03, 30);
  const corridorArea = commonAreaTotal * 0.7 - elevatorArea;
  const balconyArea = maxUnits * 5;

  const deductions: Deduction[] = [
    { label: "共用廊下", area: Math.round(corridorArea), units: 0 },
    { label: "EV・設備スペース", area: Math.round(elevatorArea), units: 0 },
    { label: "駐車場（付置義務）", area: Math.round(parkingArea), units: requiredParkingUnits },
    { label: "バルコニー（容積率不算入）", area: Math.round(balconyArea), units: 0 },
  ];

  const effectiveNetArea = netFloorArea - parkingArea;
  const effectiveUnits = Math.max(1, Math.floor(effectiveNetArea / unitArea));
  const effectiveFloorArea = Math.round(effectiveUnits * unitArea + commonAreaTotal);

  const monthlyRentPerUnit =
    Math.round((unitArea * 2800) / 1000) * 1000;
  const monthlyRevenue = monthlyRentPerUnit * effectiveUnits;
  const annualRevenue = monthlyRevenue * 12;

  const structureTypes: Exclude<StructureType, "auto">[] = ["wood", "steel", "rc"];
  const constructionCosts: ConstructionCost[] = structureTypes.map((st) => {
    const totalCostManYen = Math.round(maxTotalFloorArea * COST_PER_SQM[st]);
    const grossYield = (annualRevenue / (totalCostManYen * 10000)) * 100;
    const netYield = grossYield * 0.8;
    return {
      structureType: st,
      label: { wood: "木造", steel: "S造（軽量鉄骨）", rc: "RC造（鉄筋コンクリート）" }[st],
      totalCostManYen,
      costPerSqm: COST_PER_SQM[st],
      grossYield: Math.round(grossYield * 10) / 10,
      netYield: Math.round(netYield * 10) / 10,
    };
  });

  return {
    volume: {
      maxFloorAreaRatio: effectiveFar,
      maxBuildingCoverageRatio: limits.buildingCoverageRatio,
      maxTotalFloorArea,
      maxBuildingArea,
      maxUnits,
      effectiveFloorArea,
      effectiveUnits,
      floors,
      deductions,
    },
    revenue: {
      monthlyRentPerUnit,
      monthlyRevenue,
      annualRevenue,
      constructionCosts,
    },
    floorPlans: generateFloorPlans(floors, effectiveUnits, regulatory.floorPlanType),
  };
}

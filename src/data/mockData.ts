// Mock vehicle dataset generator - simulates PostgreSQL/MySQL backend
export type Vehicle = {
  id: string;
  vehicleType: "Sedan" | "SUV" | "Hatchback" | "Truck" | "Bike" | "Van";
  vehicleAge: number; // years
  fuelType: "Petrol" | "Diesel" | "CNG" | "Electric" | "Hybrid";
  engineCapacity: number; // cc
  mileage: number; // km
  speed: number; // km/h avg
  roadCondition: "Good" | "Fair" | "Poor";
  driverAge: number;
  trafficDensity: "Low" | "Medium" | "High";
  weatherCondition: "Clear" | "Rain" | "Fog" | "Snow";
  accidentHistory: number; // count
  maintenanceCost: number; // $
  serviceFrequency: number; // per year
  fuelConsumption: number; // L/100km or kWh/100km
  accidentRisk: "Low" | "Medium" | "High";
  condition: "Excellent" | "Good" | "Average" | "Poor" | "Critical";
  active: boolean;
  resaleValue: number;
  healthScore: number;
  month: string;
};

const vehicleTypes: Vehicle["vehicleType"][] = ["Sedan", "SUV", "Hatchback", "Truck", "Bike", "Van"];
const fuelTypes: Vehicle["fuelType"][] = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
const roadConds: Vehicle["roadCondition"][] = ["Good", "Fair", "Poor"];
const traffic: Vehicle["trafficDensity"][] = ["Low", "Medium", "High"];
const weather: Vehicle["weatherCondition"][] = ["Clear", "Rain", "Fog", "Snow"];

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function rand(min: number, max: number) { return Math.random() * (max - min) + min; }
function randInt(min: number, max: number) { return Math.floor(rand(min, max + 1)); }
function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

export function generateVehicles(n = 240): Vehicle[] {
  const list: Vehicle[] = [];
  for (let i = 0; i < n; i++) {
    const age = +rand(0.5, 18).toFixed(1);
    const mileage = Math.round(rand(500, 220000));
    const engine = randInt(600, 4500);
    const fuel = pick(fuelTypes);
    const riskScore =
      (age > 10 ? 2 : age > 5 ? 1 : 0) +
      (mileage > 150000 ? 2 : mileage > 80000 ? 1 : 0) +
      (engine > 2500 ? 1 : 0) +
      (pick(roadConds) === "Poor" ? 1 : 0) +
      (pick(weather) === "Snow" || pick(weather) === "Fog" ? 1 : 0) +
      (randInt(0, 3) > 1 ? 1 : 0);
    const accidentRisk: Vehicle["accidentRisk"] = riskScore >= 5 ? "High" : riskScore >= 3 ? "Medium" : "Low";
    const fuelCons = +(rand(4, 18) + (engine > 2000 ? 3 : 0) - (fuel === "Electric" ? 8 : 0)).toFixed(1);
    const maint = +(rand(80, 1200) + age * 25 + mileage * 0.005).toFixed(2);
    const health = Math.max(5, Math.min(100, Math.round(100 - age * 2.5 - mileage / 4000 - riskScore * 4 + (fuel === "Electric" ? 5 : 0))));
    const condition: Vehicle["condition"] =
      health >= 85 ? "Excellent" : health >= 70 ? "Good" : health >= 55 ? "Average" : health >= 35 ? "Poor" : "Critical";
    list.push({
      id: `VH-${(10000 + i).toString()}`,
      vehicleType: pick(vehicleTypes),
      vehicleAge: age,
      fuelType: fuel,
      engineCapacity: engine,
      mileage,
      speed: +rand(25, 95).toFixed(1),
      roadCondition: pick(roadConds),
      driverAge: randInt(18, 72),
      trafficDensity: pick(traffic),
      weatherCondition: pick(weather),
      accidentHistory: randInt(0, 5),
      maintenanceCost: maint,
      serviceFrequency: randInt(1, 6),
      fuelConsumption: fuelCons,
      accidentRisk,
      condition,
      active: Math.random() > 0.12,
      resaleValue: +(rand(2000, 35000) * (1 - age * 0.04) * (health / 100)).toFixed(0),
      healthScore: health,
      month: months[i % 12],
    });
  }
  return list;
}

export const VEHICLES = generateVehicles(260);

// KPIs
export const computeKPIs = (data: Vehicle[]) => {
  const active = data.filter(v => v.active).length;
  const avgMileage = Math.round(data.reduce((s, v) => s + v.mileage, 0) / data.length);
  const avgFuel = +(data.reduce((s, v) => s + v.fuelConsumption, 0) / data.length).toFixed(2);
  const avgMaint = +(data.reduce((s, v) => s + v.maintenanceCost, 0) / data.length).toFixed(2);
  const highRisk = data.filter(v => v.accidentRisk === "High").length;
  return { total: data.length, active, avgMileage, avgFuel, avgMaint, highRisk };
};
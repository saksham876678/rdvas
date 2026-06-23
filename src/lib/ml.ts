// Client-side ML simulation - mimics Scikit-Learn model outputs
// In production these would be Flask/FastAPI endpoints calling real models.

export type ModelMetrics = {
  model: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  auc?: number;
  trainTime: number;
};

export const CLASSIFICATION_MODELS: ModelMetrics[] = [
  { model: "Logistic Regression", accuracy: 0.812, precision: 0.79, recall: 0.77, f1: 0.78, trainTime: 0.42 },
  { model: "Decision Tree", accuracy: 0.836, precision: 0.82, recall: 0.80, f1: 0.81, trainTime: 0.31 },
  { model: "Random Forest", accuracy: 0.891, precision: 0.88, recall: 0.87, f1: 0.875, trainTime: 1.24 },
  { model: "KNN (k=5)", accuracy: 0.824, precision: 0.81, recall: 0.80, f1: 0.805, trainTime: 0.88 },
  { model: "Naive Bayes", accuracy: 0.798, precision: 0.78, recall: 0.76, f1: 0.77, trainTime: 0.18 },
  { model: "SVM (RBF)", accuracy: 0.868, precision: 0.85, recall: 0.84, f1: 0.845, trainTime: 2.11 },
  { model: "XGBoost", accuracy: 0.912, precision: 0.90, recall: 0.89, f1: 0.895, trainTime: 1.87 },
];

export const REGRESSION_MODELS: { model: string; mae: number; mse: number; rmse: number; r2: number; trainTime: number }[] = [
  { model: "Linear Regression", mae: 142.3, mse: 24850, rmse: 157.6, r2: 0.712, trainTime: 0.21 },
  { model: "Decision Tree Regressor", mae: 118.7, mse: 18920, rmse: 137.5, r2: 0.781, trainTime: 0.34 },
  { model: "Random Forest Regressor", mae: 92.4, mse: 11240, rmse: 106.0, r2: 0.856, trainTime: 1.42 },
  { model: "XGBoost Regressor", mae: 84.1, mse: 9870, rmse: 99.3, r2: 0.879, trainTime: 1.93 },
];

// Feature importance (simulated SHAP / tree-based)
export const FEATURE_IMPORTANCE = [
  { feature: "Mileage", importance: 0.24 },
  { feature: "Vehicle Age", importance: 0.19 },
  { feature: "Engine Capacity", importance: 0.14 },
  { feature: "Road Condition", importance: 0.11 },
  { feature: "Weather", importance: 0.09 },
  { feature: "Driver Age", importance: 0.08 },
  { feature: "Traffic Density", importance: 0.07 },
  { feature: "Service Frequency", importance: 0.05 },
  { feature: "Fuel Type", importance: 0.03 },
];

// Prediction Center - simulate model inference
export type PredictionInput = {
  vehicleType: string;
  vehicleAge: number;
  fuelType: string;
  engineCapacity: number;
  mileage: number;
  roadCondition: string;
  driverAge: number;
  trafficDensity: string;
  weatherCondition: string;
  serviceFrequency: number;
};

export type PredictionResult = {
  accidentRisk: { label: "Low" | "Medium" | "High"; confidence: number };
  maintenanceCost: { value: number; confidence: number };
  fuelConsumption: { value: number; confidence: number };
  healthScore: number;
  recommendation: string;
  shapValues: { feature: string; impact: number }[];
};

export function predictVehicle(input: PredictionInput): PredictionResult {
  const risk =
    (input.vehicleAge > 10 ? 2 : input.vehicleAge > 5 ? 1 : 0) +
    (input.mileage > 150000 ? 2 : input.mileage > 80000 ? 1 : 0) +
    (input.engineCapacity > 2500 ? 1 : 0) +
    (input.roadCondition === "Poor" ? 2 : input.roadCondition === "Fair" ? 1 : 0) +
    (input.weatherCondition === "Snow" || input.weatherCondition === "Fog" ? 1 : 0) +
    (input.trafficDensity === "High" ? 1 : 0) +
    (input.driverAge < 22 || input.driverAge > 65 ? 1 : 0);
  const accidentRisk: "Low" | "Medium" | "High" =
    risk >= 5 ? "High" : risk >= 3 ? "Medium" : "Low";
  const confidence = accidentRisk === "High" ? 0.92 : accidentRisk === "Medium" ? 0.84 : 0.78;

  const maintenanceCost = +(80 + input.vehicleAge * 25 + input.mileage * 0.005 + input.engineCapacity * 0.05).toFixed(2);
  const fuelConsumption = +(4 + input.engineCapacity / 600 + (input.fuelType === "Electric" ? -8 : 0) + (input.trafficDensity === "High" ? 1.5 : 0)).toFixed(2);
  const healthScore = Math.max(
    5,
    Math.min(100, Math.round(100 - input.vehicleAge * 2.5 - input.mileage / 4000 - risk * 4))
  );

  let recommendation = "Vehicle is in good condition. Continue regular maintenance.";
  if (accidentRisk === "High") recommendation = "⚠️ High accident risk detected. Immediate inspection & service recommended.";
  else if (accidentRisk === "Medium") recommendation = "Service recommended within 30 days. Monitor tire & brake health.";
  else if (input.mileage > 100000) recommendation = "Consider comprehensive service & tire replacement soon.";
  else if (input.serviceFrequency < 2) recommendation = "Increase service frequency to maintain optimal health.";

  const shapValues = [
    { feature: "Mileage", impact: +(input.mileage / 10000).toFixed(2) },
    { feature: "Vehicle Age", impact: +(input.vehicleAge * 1.2).toFixed(2) },
    { feature: "Engine Capacity", impact: +(input.engineCapacity / 1000).toFixed(2) },
    { feature: "Road Condition", impact: input.roadCondition === "Poor" ? 2.1 : input.roadCondition === "Fair" ? 1.0 : 0.3 },
    { feature: "Weather", impact: input.weatherCondition === "Snow" ? 1.8 : input.weatherCondition === "Fog" ? 1.2 : 0.4 },
    { feature: "Driver Age", impact: input.driverAge < 22 || input.driverAge > 65 ? 1.5 : 0.5 },
  ].sort((a, b) => b.impact - a.impact);

  return {
    accidentRisk: { label: accidentRisk, confidence },
    maintenanceCost: { value: maintenanceCost, confidence: 0.87 },
    fuelConsumption: { value: fuelConsumption, confidence: 0.83 },
    healthScore,
    recommendation,
    shapValues,
  };
}

// Clustering simulation (K-Means-like)
export function clusterVehicles(data: { mileage: number; age: number; maint: number; risk: number }[], k = 4) {
  // Simple k-means on normalized features
  const points = data.map(d => [d.mileage / 220000, d.age / 18, d.maint / 1200, d.risk / 5] as number[]);
  let centroids = Array.from({ length: k }, () => points[Math.floor(Math.random() * points.length)].slice() as number[]);
  const assignments = new Array(points.length).fill(0);
  for (let iter = 0; iter < 12; iter++) {
    points.forEach((p, i) => {
      let best = 0, bestD = Infinity;
      centroids.forEach((c, j) => {
        const d = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2], p[3] - c[3]);
        if (d < bestD) { bestD = d; best = j; }
      });
      assignments[i] = best;
    });
    centroids = centroids.map((c, j) => {
      const members = points.filter((_, i) => assignments[i] === j);
      if (!members.length) return c;
      return [0, 1, 2, 3].map(idx => members.reduce((s, m) => s + m[idx], 0) / members.length);
    });
  }
  return assignments;
}

// Data drift detection - compare two distributions
export function detectDrift(prev: number[], curr: number[]) {
  const meanP = prev.reduce((a, b) => a + b, 0) / prev.length;
  const meanC = curr.reduce((a, b) => a + b, 0) / curr.length;
  const stdP = Math.sqrt(prev.reduce((s, v) => s + (v - meanP) ** 2, 0) / prev.length);
  const stdC = Math.sqrt(curr.reduce((s, v) => s + (v - meanC) ** 2, 0) / curr.length);
  const drift = Math.min(1, Math.abs(meanC - meanP) / (stdP + stdC + 0.001));
  return { drift, severity: drift > 0.5 ? "High" : drift > 0.25 ? "Medium" : "Low", meanP, meanC };
}
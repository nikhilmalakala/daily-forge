export type BmiClassification = 'underweight' | 'healthy' | 'overweight' | 'obesity-class-1' | 'obesity-class-2' | 'obesity-class-3' | 'not-applicable-under-18';
export interface BmiResult { bmi: number; classification: BmiClassification; isAdultClassification: boolean; note?: string }
export function calculateBmi(weightKg: number, heightCm: number): number {
  if (!(weightKg > 0) || !(heightCm > 0)) throw new RangeError('weightKg and heightCm must be positive');
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}
/** Adult cut-offs only. Under 18 (or unknown age): no adult classification is applied. */
export function classifyBmi(bmi: number, age?: number): BmiResult {
  if (age === undefined || age < 18) {
    return { bmi, classification: 'not-applicable-under-18', isAdultClassification: false, note: 'Adult BMI categories do not apply under 18 (or when age is unknown); use age/sex percentiles with a clinician.' };
  }
  const classification: BmiClassification = bmi < 18.5 ? 'underweight' : bmi < 25 ? 'healthy' : bmi < 30 ? 'overweight' : bmi < 35 ? 'obesity-class-1' : bmi < 40 ? 'obesity-class-2' : 'obesity-class-3';
  return { bmi, classification, isAdultClassification: true };
}
export function bmiFor(weightKg: number, heightCm: number, age?: number): BmiResult {
  return classifyBmi(calculateBmi(weightKg, heightCm), age);
}

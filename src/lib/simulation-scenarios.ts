import type { SimulationScenario } from './simulation-types';
import { LAB_SCENARIOS } from './scenarios-labs';
import { CASE_SCENARIOS } from './scenarios-cases';

export const ALL_SCENARIOS: SimulationScenario[] = [...LAB_SCENARIOS, ...CASE_SCENARIOS];

const SCENARIO_BY_SLUG = new Map<string, SimulationScenario>(
  ALL_SCENARIOS.map((s) => [s.id, s])
);

export function getScenarioBySlug(slug: string): SimulationScenario | null {
  return SCENARIO_BY_SLUG.get(slug) || null;
}

export { LAB_SCENARIOS, CASE_SCENARIOS };

import axios from "axios";
import type { DayPlan, PlanRequest } from "./types";

const BASE_URL = "http://localhost:8080";

export async function generatePlan(request: PlanRequest): Promise<DayPlan> {
  const { data } = await axios.post<DayPlan>(`${BASE_URL}/api/plan/generate`, request);
  return data;
}

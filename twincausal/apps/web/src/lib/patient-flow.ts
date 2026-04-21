export type WorklistContributor = {
  name: string;
  value: number;
};

export type WorklistItem = {
  patient_id: string;
  site_id: string;
  review_priority: number;
  priority_band: "high" | "moderate" | "monitor";
  top_disease: string;
  top_risk: number;
  second_disease: string;
  second_risk: number;
  top_contributors: WorklistContributor[];
  best_scenario: string | null;
  best_case_delta: number | null;
  overall_opportunity_delta: number | null;
};

export type WorklistResponse = {
  count: number;
  items: WorklistItem[];
};

export function labelize(value: string) {
  return value
    .replace("_risk", "")
    .replace("_contribution", "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function formatPercent(value: number | null | undefined, digits = 0) {
  if (typeof value !== "number") {
    return "--";
  }

  return `${(value * 100).toFixed(digits)}%`;
}

export function scenarioLabel(value: string | null | undefined) {
  if (!value) {
    return "No scenario available";
  }

  return labelize(value);
}

export function priorityTone(band: WorklistItem["priority_band"]) {
  if (band === "high") {
    return "bg-[#f3dddd] text-[#7b3a3a]";
  }

  if (band === "moderate") {
    return "bg-[#ebe4d7] text-[#6e5a35]";
  }

  return "bg-[#dde7f2] text-[#24364f]";
}

export function priorityCopy(item: WorklistItem) {
  if (item.priority_band === "high") {
    return `Elevated ${labelize(item.top_disease)} risk with near-term review value.`;
  }

  if (item.priority_band === "moderate") {
    return `Meaningful ${labelize(item.top_disease)} signal worth structured follow-up.`;
  }

  return `Lower immediate risk, but still useful for longitudinal monitoring.`;
}

export function recommendedAction(item: WorklistItem) {
  const contributors = item.top_contributors.map((entry) => labelize(entry.name));
  const contributorPhrase =
    contributors.length > 1
      ? `${contributors[0]} and ${contributors[1]}`
      : contributors[0] ?? "lifestyle drivers";

  if (item.best_scenario && typeof item.best_case_delta === "number" && item.best_case_delta < 0) {
    return `Review ${contributorPhrase}, then compare the ${scenarioLabel(
      item.best_scenario,
    ).toLowerCase()} scenario for ${labelize(item.top_disease)}.`;
  }

  return `Review ${contributorPhrase} and validate whether the current ${labelize(
    item.top_disease,
  )} signal matches the broader patient context.`;
}

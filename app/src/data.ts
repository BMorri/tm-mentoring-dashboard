export type Program = {
  program_provider: string;
  description: string | null;
  geographic_reach: string | null;
  target_audience: string | null;
  duration: string | null;
  how_offered: string | null;
  specialty_areas: string | null;
  mentee_compensation: string | null;
  mentor_compensation: string | null;
  application_required: string | null;
  application_timeline: string | null;
  link: string | null;
  state_name: string | null;
  reach_type: "National" | "State";
  specialty_tags: string[];
  early_career_focus: boolean;
  virtual_option: boolean;
  no_application: boolean;
};

export async function loadPrograms(): Promise<Program[]> {
  const res = await fetch("./data/programs.json");
  const { columns, rows } = (await res.json()) as { columns: string[]; rows: unknown[][] };
  return rows.map((r) => Object.fromEntries(columns.map((c, i) => [c, r[i]])) as Program);
}

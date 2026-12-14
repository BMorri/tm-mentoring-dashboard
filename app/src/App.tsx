import { useEffect, useMemo, useRef, useState } from "react";
import { loadPrograms, type Program } from "./data";
import { isEmbed, startHeightReporting } from "./embed";

const SPECIALTIES = ["Band", "Choir", "Orchestra", "Elementary/General Music", "Modern music/styles"];
const ANY_SPECIALTY = "Mentee's choice";

type Filters = { state: string; specialty: string; earlyCareer: boolean; virtual: boolean; noApplication: boolean };
const NO_FILTERS: Filters = { state: "", specialty: "", earlyCareer: false, virtual: false, noApplication: false };

function matches(p: Program, f: Filters) {
  // A state shows its own programs plus national ones, which are open to everyone.
  if (f.state && !(p.state_name === f.state || p.reach_type === "National")) return false;
  // Programs that match mentors to the mentee's area count for every specialty.
  if (f.specialty && !(p.specialty_tags.includes(f.specialty) || p.specialty_tags.includes(ANY_SPECIALTY))) return false;
  if (f.earlyCareer && !p.early_career_focus) return false;
  if (f.virtual && !p.virtual_option) return false;
  if (f.noApplication && !p.no_application) return false;
  return true;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const isOwnState = (p: Program, state: string) => p.reach_type === "State" && p.state_name === state;

/** Sigma "TM Mentoring 2026" cards and description, led by a two-step finder: state first, then program. */
export default function App() {
  const [programs, setPrograms] = useState<Program[] | null>(null);
  const [provider, setProvider] = useState<string>("");

  useEffect(() => {
    loadPrograms().then((ps) => {
      setPrograms(ps);
      // ?provider=<name> preselects a program (useful for links and embeds). Otherwise, with ?state=, that state's
      // own program; otherwise the first one, as in Sigma.
      const params = new URLSearchParams(location.search);
      const wanted = params.get("provider");
      const st = params.get("state")?.trim() ?? "";
      setProvider(
        ps.find((p) => p.program_provider === wanted)?.program_provider
          ?? ps.find((p) => isOwnState(p, st))?.program_provider
          ?? ps[0]?.program_provider ?? "",
      );
    });
    startHeightReporting();
  }, []);

  const choose = (name: string) => {
    setProvider(name);
    const url = new URL(location.href);
    url.searchParams.set("provider", name);
    history.replaceState(null, "", url);
  };

  // ?state=<name> (e.g. ?state=Alabama, used by the Alt Cert dashboard) preselects the state filter.
  const [filters, setFilters] = useState<Filters>(() => {
    const st = new URLSearchParams(location.search).get("state")?.trim();
    return st ? { ...NO_FILTERS, state: st } : NO_FILTERS;
  });
  const states = useMemo(
    () => [...new Set([...(programs ?? []).map((x) => x.state_name), filters.state].filter((x): x is string => !!x))].sort(),
    [programs, filters.state],
  );
  // State programs first, then national ones; alphabetical within each group.
  const matching = useMemo(
    () => (programs ?? []).filter((x) => matches(x, filters))
      .sort((a, b) => (a.reach_type === b.reach_type ? 0 : a.reach_type === "State" ? -1 : 1)
        || a.program_provider.localeCompare(b.program_provider)),
    [programs, filters],
  );
  const statePrograms = matching.filter((x) => x.reach_type === "State");
  const nationalPrograms = matching.filter((x) => x.reach_type === "National");
  const stateHasOwn = !filters.state || (programs ?? []).some((x) => isOwnState(x, filters.state));
  const moreFiltersOn = filters.specialty !== "" || filters.earlyCareer || filters.virtual || filters.noApplication;
  const [moreOpen, setMoreOpen] = useState(false);

  // Keep the selected program inside the filtered list. When the state changes, jump to that state's own program.
  const lastState = useRef<string | null>(null);
  useEffect(() => {
    if (!programs) return;
    const stateChanged = lastState.current !== null && lastState.current !== filters.state;
    lastState.current = filters.state;
    if (!matching.length) return;
    const own = filters.state ? matching.find((x) => isOwnState(x, filters.state)) : undefined;
    if (stateChanged && own) choose(own.program_provider);
    else if (!matching.some((x) => x.program_provider === provider)) choose(matching[0].program_provider);
  }, [matching]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setFilters({ ...filters, [k]: v });
  const p = matching.length ? programs?.find((x) => x.program_provider === provider) : undefined;
  const reach = p && (p.reach_type === "State" && p.state_name ? `${p.state_name} only` : p.geographic_reach);

  return (
    <div className={`viz-root${isEmbed ? " embed" : ""}`}>
      <div className="logo-row">
        <img className="logo" src="./brand/teachmusic.png" alt="Teach Music" />
      </div>

      <h1>Music Education Mentoring Dashboard</h1>
      <p className="intro">Start with your state to see the mentoring programs open to you. Then choose a program to see its details.</p>

      <section className="steps" aria-label="Find a mentoring program">
        <label className="step">
          <span className="step-label"><span className="step-num">1</span> Your state</span>
          <select value={filters.state} onChange={(e) => set("state", e.target.value)} disabled={!programs}>
            <option value="">All states</option>
            {states.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="step">
          <span className="step-label">
            <span className="step-num">2</span> Choose a program
            {programs && <span className="step-count">({matching.length} match)</span>}
          </span>
          <select id="provider" value={matching.length ? provider : ""} onChange={(e) => choose(e.target.value)} disabled={!programs || !matching.length}>
            {!matching.length && <option value="">No matching programs</option>}
            {statePrograms.length > 0 && (
              <optgroup label={filters.state && stateHasOwn ? `${filters.state} programs` : "State programs"}>
                {statePrograms.map((x) => <option key={x.program_provider} value={x.program_provider}>{x.program_provider}</option>)}
              </optgroup>
            )}
            {nationalPrograms.length > 0 && (
              <optgroup label="National programs (open to every state)">
                {nationalPrograms.map((x) => <option key={x.program_provider} value={x.program_provider}>{x.program_provider}</option>)}
              </optgroup>
            )}
          </select>
        </label>
        <div className="step reach">
          <span className="step-label">Geographic Reach</span>
          <div className="reach-value">{reach}</div>
        </div>
      </section>

      <div className="status" aria-live="polite">
        {filters.state && stateHasOwn && (
          <>Showing {statePrograms.length === 1 ? `${filters.state}'s state program` : `${statePrograms.length} ${filters.state} programs`} plus {plural(nationalPrograms.length, "national program")} open to every teacher.</>
        )}
        {filters.state && !stateHasOwn && (
          <>No {filters.state}-specific program is listed yet. These national programs are open to everyone.</>
        )}
        {!filters.state && programs && <>Showing all {programs.length} programs. Pick your state to narrow the list.</>}
      </div>

      <details className="more" open={moreOpen} onToggle={(e) => setMoreOpen(e.currentTarget.open)}>
        <summary>More filters{moreFiltersOn && " (on)"}</summary>
        <div className="more-controls">
          <label>
            <span>Specialty</span>
            <select value={filters.specialty} onChange={(e) => set("specialty", e.target.value)}>
              <option value="">Any specialty</option>
              {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="check"><input type="checkbox" checked={filters.earlyCareer} onChange={(e) => set("earlyCareer", e.target.checked)} /> Early-career focus</label>
          <label className="check"><input type="checkbox" checked={filters.virtual} onChange={(e) => set("virtual", e.target.checked)} /> Virtual or hybrid</label>
          <label className="check"><input type="checkbox" checked={filters.noApplication} onChange={(e) => set("noApplication", e.target.checked)} /> No application required</label>
          {(moreFiltersOn || filters.state) && <button className="clear" onClick={() => setFilters(NO_FILTERS)}>Clear all filters</button>}
        </div>
      </details>

      <section className="description" aria-live="polite">
        <h2>Program Description</h2>
        <p>{p ? p.description : programs && "No programs match these filters. Try clearing one."}</p>
      </section>

      <div className="band">
        <Card title="Program Target Audience*" value={p?.target_audience} />
        <Card title="Duration of Mentorship" value={p?.duration} />
        <Card title="How Offered" subtitle="(In Person, Hybrid, Virtual)" value={p?.how_offered} />
        <Card title="Specialty Areas (If Any)" value={p?.specialty_areas} />
      </div>
      <div className="band">
        <Card title="Mentee Compensation" value={p?.mentee_compensation} />
        <Card title="Mentor Compensation" value={p?.mentor_compensation} />
        <Card title="Application Required?" value={p?.application_required} />
        <Card title="Application Timeline?" value={p?.application_timeline} />
      </div>

      <div className="link-row">
        {p?.link && (
          <a className="link-button" href={p.link} target="_blank" rel="noreferrer">Page/Application Link</a>
        )}
      </div>

      <p className="footnote">
        *Options include: First year teacher, First 1-3 years' teacher, First 1-5 years, New to specialty area, or All
      </p>
    </div>
  );
}

function Card({ title, subtitle, value }: { title: string; subtitle?: string; value?: string | null }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {subtitle && <div className="card-sub">{subtitle}</div>}
      <div className="card-value">{value}</div>
    </div>
  );
}

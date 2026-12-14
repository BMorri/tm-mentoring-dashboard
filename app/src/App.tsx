import { useEffect, useMemo, useState } from "react";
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

/** Sigma "TM Mentoring 2026" layout, plus filters that narrow the program list. */
export default function App() {
  const [programs, setPrograms] = useState<Program[] | null>(null);
  const [provider, setProvider] = useState<string>("");

  useEffect(() => {
    loadPrograms().then((ps) => {
      setPrograms(ps);
      // ?provider=<name> preselects a program (useful for links and embeds); otherwise the first one, as in Sigma.
      const wanted = new URLSearchParams(location.search).get("provider");
      setProvider(ps.find((p) => p.program_provider === wanted)?.program_provider ?? ps[0]?.program_provider ?? "");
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
  const stateHasOwn = !filters.state || (programs ?? []).some((x) => x.state_name === filters.state && x.reach_type === "State");
  const matching = useMemo(
    () => (programs ?? []).filter((x) => matches(x, filters))
      .sort((a, b) => a.program_provider.localeCompare(b.program_provider)),
    [programs, filters],
  );
  const filtered = filters !== NO_FILTERS;

  // Keep the selected program inside the filtered list.
  useEffect(() => {
    if (matching.length && !matching.some((x) => x.program_provider === provider)) choose(matching[0].program_provider);
  }, [matching]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setFilters({ ...filters, [k]: v });
  const p = matching.length ? programs?.find((x) => x.program_provider === provider) : undefined;

  return (
    <div className={`viz-root${isEmbed ? " embed" : ""}`}>
      <div className="logo-row">
        <img className="logo" src="./brand/teachmusic.png" alt="Teach Music" />
      </div>

      <div className="title-row">
        <div className="side">
          <label className="side-label" htmlFor="provider">Select a Program Provider</label>
          <select id="provider" value={provider} onChange={(e) => choose(e.target.value)} disabled={!programs}>
            {matching.map((x) => (
              <option key={x.program_provider} value={x.program_provider}>{x.program_provider}</option>
            ))}
          </select>
        </div>
        <h1>Music Education Mentoring Dashboard</h1>
        <div className="side">
          <div className="side-label">Geographic Reach</div>
          <div className="side-value">{p?.geographic_reach}</div>
        </div>
      </div>

      <section className="finder" aria-label="Narrow the list of programs">
        <div className="finder-title">Find a program that fits</div>
        <div className="finder-controls">
          <label>
            <span>Your state</span>
            <select value={filters.state} onChange={(e) => set("state", e.target.value)}>
              <option value="">All states</option>
              {states.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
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
        </div>
        <div className="finder-status" aria-live="polite">
          <strong>{matching.length}</strong> of {programs?.length ?? 0} programs match
          {filters.state && stateHasOwn && <> &middot; includes national programs open to all states</>}
          {filters.state && !stateHasOwn && <> &middot; no {filters.state}-specific program is listed yet; these national programs are open to everyone</>}
          {filtered && <button className="clear" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button>}
        </div>
      </section>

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

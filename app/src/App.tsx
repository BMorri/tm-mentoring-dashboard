import { useEffect, useState } from "react";
import { loadPrograms, type Program } from "./data";
import { isEmbed, startHeightReporting } from "./embed";

/** Mirror of the Sigma "TM Mentoring 2026" page: pick one program, see its details. */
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

  const p = programs?.find((x) => x.program_provider === provider);

  return (
    <div className={`viz-root${isEmbed ? " embed" : ""}`}>
      <div className="logo-row">
        <img className="logo" src="./brand/teachmusic.png" alt="Teach Music" />
      </div>

      <div className="title-row">
        <div className="side">
          <label className="side-label" htmlFor="provider">Select a Program Provider</label>
          <select id="provider" value={provider} onChange={(e) => choose(e.target.value)} disabled={!programs}>
            {(programs ?? []).map((x) => (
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

      <section className="description" aria-live="polite">
        <h2>Program Description</h2>
        <p>{p?.description}</p>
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

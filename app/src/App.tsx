import { useEffect, useMemo, useState } from "react";
import { COLUMNS, loadPrograms, type Program } from "./data";
import { isEmbed, startHeightReporting } from "./embed";
import { ProviderFilter } from "./ProviderFilter";

export default function App() {
  const [programs, setPrograms] = useState<Program[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => { loadPrograms().then(setPrograms); startHeightReporting(); }, []);

  const providers = useMemo(() => (programs ?? []).map((p) => p.program_provider), [programs]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (programs ?? []).filter(
      (p) =>
        (selected.length === 0 || selected.includes(p.program_provider)) &&
        (!q || COLUMNS.some(({ key }) => String(p[key] ?? "").toLowerCase().includes(q))),
    );
  }, [programs, selected, query]);

  return (
    <div className={`viz-root${isEmbed ? " embed" : ""}`}>
      {!isEmbed && (
        <header>
          <h1>Music Educator Mentoring Opportunities</h1>
          <p className="sub">Mentoring programs for music teachers offered by national organizations and state associations.</p>
        </header>
      )}
      <main>
        <div className="filters">
          <ProviderFilter options={providers} selected={selected} onChange={setSelected} />
          <label className="filter">
            Search
            <input type="search" value={query} placeholder="Keyword, state, specialty…" onChange={(e) => setQuery(e.target.value)} />
          </label>
          <span className="count" aria-live="polite">
            {programs ? `${rows.length} of ${programs.length} programs` : "Loading…"}
          </span>
        </div>
        <ProgramTable rows={rows} />
      </main>
      {!isEmbed && (
        <footer>
          <img className="footer-logo" src="./brand/quadrant-white.svg" alt="Quadrant Research" />
          <p>
            Source: TeachMusic mentoring opportunities survey of program providers. Program details are as reported by each provider;
            check the program's own page for current information.
            <br />Copyright © 2026 Quadrant Research. All Rights Reserved.
          </p>
        </footer>
      )}
    </div>
  );
}

function ProgramTable({ rows }: { rows: Program[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{COLUMNS.map((c) => <th key={c.key} scope="col">{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.program_provider}>
              {COLUMNS.map(({ key, label }) => (
                <td key={key} data-label={label} className={`col-${key}`}>
                  {key === "description" ? <Description text={p.description} /> :
                   key === "link" ? <ProgramLink href={p.link} /> :
                   key === "program_provider" ? <strong>{p[key]}</strong> : p[key]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={COLUMNS.length} className="empty">No programs match these filters.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Description({ text }: { text: string | null }) {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  const long = text.length > 180;
  return (
    <span>
      {open || !long ? text : `${text.slice(0, 170).trimEnd()}…`}
      {long && (
        <button className="more" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? "Less" : "More"}
        </button>
      )}
    </span>
  );
}

function ProgramLink({ href }: { href: string | null }) {
  if (!href) return null;
  const email = href.startsWith("mailto:");
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {email ? "Email program contact" : "Visit program page"}
    </a>
  );
}

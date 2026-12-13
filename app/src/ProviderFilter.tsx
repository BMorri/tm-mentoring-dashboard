import { useEffect, useRef, useState } from "react";

/** Multi-select list filter, like Sigma's Program Provider list control. Empty selection = all. */
export function ProviderFilter({ options, selected, onChange }: {
  options: string[]; selected: string[]; onChange: (v: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const toggle = (o: string) => onChange(selected.includes(o) ? selected.filter((s) => s !== o) : [...selected, o]);
  const summary = selected.length === 0 ? "All" : selected.length === 1 ? selected[0] : `${selected.length} selected`;

  return (
    <div className="filter" ref={ref}>
      <span id="provider-label">Program Provider</span>
      <button className="select" aria-haspopup="listbox" aria-expanded={open} aria-labelledby="provider-label" onClick={() => setOpen(!open)}>
        <span>{summary}</span><span aria-hidden>▾</span>
      </button>
      {open && (
        <div className="menu" role="listbox" aria-multiselectable="true">
          <button className="menu-clear" onClick={() => onChange([])} disabled={selected.length === 0}>Clear selection</button>
          {options.map((o) => (
            <label key={o} className="menu-item">
              <input type="checkbox" checked={selected.includes(o)} onChange={() => toggle(o)} /> {o}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

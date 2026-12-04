"use client";
// Many districts in one compact dropdown instead of a long row of checkboxes. Used by Find deals (transporter:
// pickup districts), Marketplace (dealer: farmer's districts) and Create listing (farmer: other targeted districts).
import { useEffect, useMemo, useRef, useState } from "react";

type District = { id: number; name: string; count?: number };

/** Search, tick, or choose all / none / only my district. `value` null = all; `count` (optional) is shown beside each name;
 *  `full` = the open panel is exactly as wide as the field (for a wide field). */
export function DistrictPicker({ id, label = "Districts", districts, value, mine = null, allButton = true, full = false, onChange }: {
  id?: string; label?: string; districts: District[]; value: number[] | null; mine?: number | null; allButton?: boolean; full?: boolean; onChange: (ids: number[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const chosen = value ?? districts.map((d) => d.id);
  const has = new Set(chosen);

  // close on a click outside or Escape; put the cursor in the search box when it opens
  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", key);
    search.current?.focus();
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", key); };
  }, [open]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? districts.filter((d) => d.name.toLowerCase().includes(t)) : districts;
  }, [q, districts]);
  const names = districts.filter((d) => has.has(d.id)).map((d) => d.name);
  const all = value === null || (districts.length > 0 && names.length === districts.length);
  const summary = all ? "All districts" : !names.length ? "No district chosen" : names.length <= 3 ? names.join(", ") : `${names.length} districts`;
  const toggle = (d: number) => onChange(has.has(d) ? chosen.filter((x) => x !== d) : [...chosen, d]);

  return (
    <div className={"dpick" + (full ? " full" : "")} ref={box}>
      <button type="button" id={id} className="dpick-btn" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="dpick-txt">{summary}</span>
        {all && districts.length > 0 && <span className="dpick-n">{districts.length}</span>}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="dpick-pop" role="group" aria-label={label}>
          <div className="dpick-top">
            <input ref={search} type="text" placeholder="Search district" value={q} onChange={(e) => setQ(e.target.value)} />
            {allButton && <button type="button" className="btn ghost sm" onClick={() => onChange(districts.map((d) => d.id))}>All</button>}
            <button type="button" className="btn ghost sm" onClick={() => onChange([])}>None</button>
            {mine !== null && <button type="button" className="btn ghost sm" onClick={() => onChange([mine])}>Only my district</button>}
          </div>
          <div className="dpick-list">
            {shown.map((d) => (
              <label key={d.id}>
                <input type="checkbox" checked={has.has(d.id)} onChange={() => toggle(d.id)} /><span>{d.name}</span>
                {d.count !== undefined && <em className={d.count ? "" : "zero"}>{d.count}</em>}
              </label>
            ))}
            {!shown.length && <p className="small muted">No district matches</p>}
          </div>
          <div className="dpick-foot">
            <span className="small muted">{`${names.length} of ${districts.length} chosen`}</span>
            <button type="button" className="btn sm" onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

"""Export the directory mart to compact JSON for the static site.

Usage: python scripts/export_app_data.py data/tm_mentoring.duckdb app/public/data
Writes {"columns": [...], "rows": [[...], ...]} plus a small meta file.
"""
import json
import sys
from datetime import date
from pathlib import Path

import duckdb

db, out = sys.argv[1], Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
con = duckdb.connect(db, read_only=True)

rel = con.sql("""
    select program_provider, description, geographic_reach, target_audience, duration, how_offered,
           specialty_areas, mentee_compensation, mentor_compensation, application_required,
           application_timeline, link, state_name, reach_type,
           specialty_tags, early_career_focus, virtual_option, no_application
    from mart_programs order by source_row
""")
rows = rel.fetchall()
(out / "programs.json").write_text(json.dumps({"columns": rel.columns, "rows": rows}, separators=(",", ":")))
(out / "meta.json").write_text(json.dumps({"built": date.today().isoformat(), "programs": len(rows)}))
print(f"programs: {len(rows)} rows")

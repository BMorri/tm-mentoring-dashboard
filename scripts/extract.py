"""Stage the TeachMusic mentoring programs workbook to parquet.

Usage: python scripts/extract.py data/raw/mentoring_programs.xlsx data/staged
Source: Google Drive "Mentoring Opportunities Spreadsheet TeachMusic DRAFT 08.12.25.xlsx", Sheet1.
Keeps the 12 named columns, drops blank rows, and records each cell's hyperlink target
(the sheet stores links as both text and hyperlinks).
"""
import sys
from pathlib import Path

import openpyxl
import pandas as pd

COLUMNS = {
    "Program Provider": "program_provider",
    "Brief Program Description (50 words or less)": "description",
    "Geographic Reach": "geographic_reach",
    "Target Audience for Program": "target_audience",
    "Duration of Mentorship": "duration",
    "How offered? (In person, hybrid, virtual)": "how_offered",
    "Specialty areas (if any)": "specialty_areas",
    "Mentee compensation?": "mentee_compensation",
    "Mentor compensation?": "mentor_compensation",
    "Application Required?": "application_required",
    "Application timeline?": "application_timeline",
    "Program Resource Page_Application link.": "link",
}

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
ws = openpyxl.load_workbook(src).worksheets[0]
header = [c.value for c in ws[1]]
missing = [h for h in COLUMNS if h not in header]
if missing:
    sys.exit(f"Source is missing expected columns: {missing}")
idx = {COLUMNS[h]: header.index(h) for h in COLUMNS}

records = []
for row in ws.iter_rows(min_row=2):
    rec = {name: row[i].value for name, i in idx.items()}
    if not rec["program_provider"]:
        continue
    link_cell = row[idx["link"]]
    rec["link_target"] = link_cell.hyperlink.target if link_cell.hyperlink else None
    rec["source_row"] = row[0].row
    records.append(rec)

df = pd.DataFrame(records).astype({c: "string" for c in [*COLUMNS.values(), "link_target"]})
df.to_parquet(out / "programs.parquet", index=False)
print(f"programs: {len(df)} rows -> {out / 'programs.parquet'}")

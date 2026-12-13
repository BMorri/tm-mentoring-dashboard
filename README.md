# TeachMusic mentoring opportunities directory

A static, embeddable rebuild of the Sigma workbook **TM Mentoring 2026** ("Music Education Mentoring
Dashboard"): pick a program provider and see that program's description, eight detail cards and its
page/application link. Layout and colors follow the Sigma page; the Teach Music logo is in
`app/public/brand/teachmusic.png`. Same pattern as the Prop 28 rebuild
(dbt + DuckDB pipeline, React front end on Cloudflare Pages).

## Pipeline

```
data/raw/mentoring_programs.xlsx      # Drive: "Mentoring Opportunities Spreadsheet TeachMusic DRAFT 08.12.25.xlsx" (gitignored)
  -> scripts/extract.py               # Sheet1 -> data/staged/programs.parquet
  -> dbt (DuckDB)                     # stg_programs -> mart_programs, answer-key tests
  -> scripts/export_app_data.py       # mart -> app/public/data/programs.json (committed)
  -> app/ (Vite + React)              # Cloudflare Pages builds this folder
```

```bash
pip install dbt-core dbt-duckdb duckdb pandas pyarrow openpyxl
python scripts/extract.py data/raw/mentoring_programs.xlsx data/staged
cd dbt && dbt build --profiles-dir . && cd ..
python scripts/export_app_data.py data/tm_mentoring.duckdb app/public/data
cd app && npm install && npm run dev
```

To update the data: download the latest workbook from Drive to `data/raw/mentoring_programs.xlsx`,
rerun the three steps, and commit `app/public/data/`. Pushing to `main` redeploys.

## Answer key (mirror check)

`dbt/seeds/sigma_answer_key.csv` holds the 22 programs from the Sigma table (08.12.25 CSV), queried
with the Program Provider control cleared. `tests/answer_key_matches_sigma.sql` compares every field
(264 checks) and fails on any difference not listed in `seeds/known_source_changes.csv`.

Current result: 262 fields match exactly; 2 links differ because the December 2026 sheet updated them:

| Program | Change | Status |
|---|---|---|
| WMEA (Wyoming) | Google Doc link replaced by wyomea.org mentorship page | Intentional update |
| LMEA (Louisiana) | URL slug changed to `lmea-mentorship-program` | Intentional update |

The December sheet also pointed Missouri at the Arkansas (arkmea.org) page. Bob confirmed `http://mmea.net/`,
so `seeds/source_corrections.csv` restores it until the sheet is fixed.

The December sheet adds 7 programs not in Sigma (Nebraska MEA, Minnesota Band Directors, MN ACDA,
Yamaha, Music Will, Florida Bandmasters, Education Through Music), for 29 in total.

## Cloudflare Pages

Git-connected project: root directory `app`, build command `npm run build`, output `dist`.
`app/.node-version` pins Node 22.

Or as a Worker (static assets): connect the repo under Workers, root directory `/`, build command
`cd app && npm ci && npm run build`, deploy command `npx wrangler deploy` (reads `wrangler.jsonc`). `app/public/_headers` allows the site to be framed on any domain.

## Embedding

`?embed=1` trims the outer padding for iframes. `?provider=<name>` preselects a program, e.g.
`?provider=IMEA%20(Idaho)`; otherwise the first program is shown, as in Sigma. Basic embed:

```html
<iframe src="https://tm-mentoring-dashboard.bobm-0f2.workers.dev/?embed=1" title="Music Education Mentoring Dashboard"
        style="width:100%;height:900px;border:0" loading="lazy"></iframe>
```

Auto-height (optional): the page posts its height to the parent window.

```html
<iframe id="tm-mentoring" src="https://tm-mentoring-dashboard.bobm-0f2.workers.dev/?embed=1" title="Music Education Mentoring Dashboard"
        style="width:100%;height:900px;border:0" loading="lazy"></iframe>
<script>
  window.addEventListener("message", function (e) {
    if (e.data && e.data.type === "tm-mentoring:height")
      document.getElementById("tm-mentoring").style.height = e.data.height + "px";
  });
</script>
```

The cards drop to two columns below 1000px wide and one column below 560px.

## Known data quirks (left as-is in the mirror)

"Muli-year" (typo for Multi-year, 6 programs), "PMEA (Pennsylvania" (missing parenthesis),
"ASTA iprovides", inconsistent "none" / "N/A" / "Rolling" timelines, and comma-separated
multi-value fields (target audience, duration, specialty areas). Candidates for the revise pass.

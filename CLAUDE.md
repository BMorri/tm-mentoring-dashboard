# Context for Claude sessions

Music Education Mentoring Dashboard for Teach Music, rebuilt from the Sigma workbook
"TM Mentoring 2026" (Quadrant Research). Owner: Bob Morrison.

- Live: https://tm-mentoring-dashboard.bobm-0f2.workers.dev (Cloudflare Worker, Git-connected;
  every push to main redeploys; config in wrangler.jsonc).
- Source: Google Drive xlsx "Mentoring Opportunities Spreadsheet TeachMusic DRAFT 08.12.25.xlsx"
  (file id 11myFmp-Et56KhqRrozaGOrEecflBsglr, Sheet1). Download it to data/raw/mentoring_programs.xlsx,
  then run the pipeline in README.md and commit app/public/data/.
- Sigma answer key: seeds/sigma_answer_key.csv (22 programs); test must keep passing.
- Decisions so far: mirror Sigma layout (logo, dropdown, description panel, 8 cards, link button);
  Missouri link overridden to http://mmea.net/ (seeds/source_corrections.csv); finder filters added;
  programs with no state (Education Through Music) show for every state.
- Dec 2026: Bob found the provider/state dropdowns confusing; chose a guided two-step layout (1. Your state,
  2. Choose a program, grouped state/national, state pick opens that state's own program; other filters under
  "More filters"). The program dropdown no longer sits in the title row.
- Must stay embeddable (iframe snippet in README; ?embed=1, ?provider=).
- Not yet approved: US map, last-verified dates / link checks, share link, suggest-a-program, original logo file.

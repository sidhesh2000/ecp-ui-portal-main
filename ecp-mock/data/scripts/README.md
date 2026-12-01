data/scripts — README

Purpose
- Tools for keeping the mock API registry and mock implementations synced with the authoritative API lists (python swagger) and the BFF CSV.

What remains in this folder
- `compare_bff_vs_mock.py` — compares the normalized BFF CSV (`data/normalized-bff-api-list.csv`) to the `mocked-apis-list.csv` in the repo root and writes a short missing-APIs report.
- `compare_mock_vs_swagger.py` — consolidated comparator that compares `mocked-apis-list.csv` with `python-api-swagger.json` (repo root). Produces a textual report when run.
- `fix-bff-csv.ps1` — PowerShell script that normalizes the original BFF CSV into `data/normalized-bff-api-list.csv`.

How to run
- From PowerShell (recommended):

```powershell
# Fix/normalize the BFF CSV
cd <repo-root>\ecp-mock\data\scripts
./fix-bff-csv.ps1 -InputFile "..\BFF - API List and Schema(API).csv" -OutputFile "..\normalized-bff-api-list.csv"

# Compare normalized BFF CSV with mocked list
python compare_bff_vs_mock.py

# Compare mocked APIs with python swagger
python compare_mock_vs_swagger.py
```

- From the project root using npm scripts (from `ecp-mock`):

```powershell
cd <repo-root>\ecp-mock
npm run fix-bff-csv      # wraps the PowerShell normalizer
npm run compare:bff-mock # runs compare_bff_vs_mock.py
npm run compare:mock-swagger # runs compare_mock_vs_swagger.py
```

Notes
- The authoritative swagger file is `python-api-swagger.json` at the repository root. The comparators make best-effort extraction and normalization of path parameter formats (`{param}` vs `:param`) so the three sources are treated equivalently.
- Keep `mocked-apis-list.csv` in sync when you add or remove mock routes; the comparators depend on it.
- I removed older analysis scripts and generated CSV/txt reports during cleanup to keep the tooling focused. If you need any removed scripts restored, I can retrieve them from git history and re-add them.

Contact
- If you want me to commit these changes and push a branch, tell me the branch name and I'll create the commit and push it.
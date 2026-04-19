# TwinCausal API

FastAPI backend for the TwinCausal federated digital twin healthcare research platform.

## Current Purpose

The API currently provides MVP control-plane routes for:

- Health checks
- Project registry
- Federated site registry
- Schema requirements
- Schema validation

The central API is designed to store app metadata and approved summaries only. Raw patient data should remain inside each federated site boundary.

## Setup

Create and activate a virtual environment:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Run the development server:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

Use `python -m uvicorn` instead of `uvicorn` directly so PowerShell reliably uses the executable from the active virtual environment.

## Local URLs

```text
Health check:
http://localhost:8000/health

Interactive API docs:
http://localhost:8000/docs

Projects:
http://localhost:8000/projects

Federated sites:
http://localhost:8000/sites

Schema requirements:
http://localhost:8000/schema/requirements
```

## Current API Routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Check API health |
| GET | `/projects` | List MVP projects |
| GET | `/projects/{project_id}` | Get one project |
| GET | `/sites` | List synthetic federated sites |
| GET | `/sites/{site_id}` | Get one federated site |
| GET | `/schema/requirements` | View required MVP table columns |
| POST | `/schema/validate` | Validate submitted table schemas |

## Example Schema Validation Request

Use this body in `POST /schema/validate`:

```json
{
  "site_id": "site-a",
  "tables": [
    {
      "name": "patients",
      "columns": ["patient_id", "birth_year", "sex", "site_id"]
    },
    {
      "name": "observations",
      "columns": ["patient_id", "timestamp", "variable_name", "value"]
    },
    {
      "name": "lifestyle_factors",
      "columns": ["patient_id", "timestamp", "factor_name", "value"]
    },
    {
      "name": "diagnoses",
      "columns": [
        "patient_id",
        "diagnosis_code",
        "diagnosis_name",
        "diagnosis_timestamp"
      ]
    },
    {
      "name": "site_metadata",
      "columns": ["site_id", "site_name"]
    }
  ]
}
```

Expected result:

```json
{
  "site_id": "site-a",
  "valid": true,
  "results": [
    {
      "table": "patients",
      "valid": true,
      "missing_columns": []
    }
  ],
  "message": "Schema is valid."
}
```

The actual `results` array includes one validation object per required table.

## Synthetic Data Workflow

Synthetic data scripts live in:

```text
twincausal/packages/schemas/scripts
```

Run them from this API folder with the virtual environment active:

```powershell
python ..\..\packages\schemas\scripts\generate_synthetic_data.py
python ..\..\packages\schemas\scripts\validate_synthetic_data.py
python ..\..\packages\schemas\scripts\split_synthetic_by_site.py
python ..\..\packages\schemas\scripts\summarize_site_data.py
```

Generated data is written under:

```text
twincausal/data/synthetic
```

## Troubleshooting

If dependency installation fails on `httptools`, make sure `requirements.txt` uses plain `uvicorn==0.34.0`, not `uvicorn[standard]`.

If `uvicorn` is not recognized, run:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

If synthetic root CSV files are missing, rerun:

```powershell
python ..\..\packages\schemas\scripts\generate_synthetic_data.py
```


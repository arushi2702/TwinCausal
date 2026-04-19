from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel


router = APIRouter(prefix="/schema", tags=["schema"])


REQUIRED_TABLES = {
    "patients": ["patient_id", "birth_year", "sex", "site_id"],
    "observations": ["patient_id", "timestamp", "variable_name", "value"],
    "lifestyle_factors": ["patient_id", "timestamp", "factor_name", "value"],
    "diagnoses": [
        "patient_id",
        "diagnosis_code",
        "diagnosis_name",
        "diagnosis_timestamp",
    ],
    "site_metadata": ["site_id", "site_name"],
}


class TableSchema(BaseModel):
    name: str
    columns: list[str]


class SchemaValidationRequest(BaseModel):
    site_id: str
    tables: list[TableSchema]


class TableValidationResult(BaseModel):
    table: str
    valid: bool
    missing_columns: list[str]


class SchemaValidationResponse(BaseModel):
    site_id: str
    valid: bool
    results: list[TableValidationResult]
    message: str


@router.get("/requirements")
def get_schema_requirements() -> dict[str, list[str]]:
    return REQUIRED_TABLES


@router.post("/validate", response_model=SchemaValidationResponse)
def validate_schema(payload: SchemaValidationRequest):
    submitted_tables = {table.name: table.columns for table in payload.tables}
    results: list[TableValidationResult] = []

    for table_name, required_columns in REQUIRED_TABLES.items():
        submitted_columns = submitted_tables.get(table_name, [])
        missing_columns = [
            column for column in required_columns if column not in submitted_columns
        ]

        results.append(
            TableValidationResult(
                table=table_name,
                valid=len(missing_columns) == 0,
                missing_columns=missing_columns,
            )
        )

    is_valid = all(result.valid for result in results)

    return SchemaValidationResponse(
        site_id=payload.site_id,
        valid=is_valid,
        results=results,
        message="Schema is valid." if is_valid else "Schema is missing required columns.",
    )

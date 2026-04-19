from pydantic import BaseModel
from fastapi import APIRouter


router = APIRouter(prefix="/projects", tags=["projects"])


class Project(BaseModel):
    id: str
    name: str
    status: str
    description: str
    federated_sites: int
    patient_twins: int
    disease_targets: list[str]
    lifestyle_factors: list[str]


PROJECTS = [
    Project(
        id="lifestyle-risk-twin-mvp",
        name="Lifestyle Risk Twin MVP",
        status="active",
        description="Federated disease-risk prediction with lifestyle causal contributors.",
        federated_sites=3,
        patient_twins=12480,
        disease_targets=[
            "type_2_diabetes",
            "hypertension",
            "chronic_kidney_disease",
            "coronary_artery_disease",
        ],
        lifestyle_factors=[
            "sleep_consistency",
            "sedentary_time",
            "stress_level",
            "exercise_minutes",
            "diet_quality",
            "smoking_status",
        ],
    )
]


@router.get("", response_model=list[Project])
def list_projects():
    return PROJECTS


@router.get("/{project_id}", response_model=Project)
def get_project(project_id: str):
    for project in PROJECTS:
        if project.id == project_id:
            return project

    raise ValueError(f"Project not found: {project_id}")

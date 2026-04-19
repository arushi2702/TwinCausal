from pydantic import BaseModel
from fastapi import APIRouter


router = APIRouter(prefix="/sites", tags=["sites"])


class FederatedSite(BaseModel):
    id: str
    name: str
    status: str
    region: str
    patient_count: int
    data_modalities: list[str]
    last_sync: str


SITES = [
    FederatedSite(
        id="site-a",
        name="Synthetic Hospital A",
        status="connected",
        region="North India",
        patient_count=4200,
        data_modalities=["vitals", "labs", "lifestyle", "diagnoses"],
        last_sync="2026-04-19T10:30:00Z",
    ),
    FederatedSite(
        id="site-b",
        name="Synthetic Hospital B",
        status="connected",
        region="South India",
        patient_count=3980,
        data_modalities=["vitals", "wearables", "lifestyle", "diagnoses"],
        last_sync="2026-04-19T10:35:00Z",
    ),
    FederatedSite(
        id="site-c",
        name="Synthetic Wellness Cohort",
        status="pending_validation",
        region="West India",
        patient_count=4300,
        data_modalities=["wearables", "surveys", "lifestyle", "diagnoses"],
        last_sync="2026-04-18T18:10:00Z",
    ),
]


@router.get("", response_model=list[FederatedSite])
def list_sites():
    return SITES


@router.get("/{site_id}", response_model=FederatedSite)
def get_site(site_id: str):
    for site in SITES:
        if site.id == site_id:
            return site

    raise ValueError(f"Site not found: {site_id}")

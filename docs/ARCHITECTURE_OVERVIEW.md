# TwinCausal Architecture Overview

```mermaid
flowchart TD
    A["Synthetic longitudinal patient data"] --> B["Schema validation"]
    B --> C["Federated site split: site-a, site-b, site-c"]
    C --> D["Local site training"]
    D --> E["Federated summary and round history"]
    C --> F["Digital twin feature builder"]
    F --> G["Disease-risk model"]
    G --> H["Patient disease-risk artifacts"]
    F --> I["Causal dataset builder"]
    H --> I
    I --> J["Lifestyle causal analysis"]
    J --> K["Causal model card"]
    I --> L["Counterfactual simulation"]
    E --> M["FastAPI backend"]
    H --> M
    J --> M
    K --> M
    L --> M
    M --> N["Next.js research console"]
```

## Backend Routes

| Route | Purpose |
|---|---|
| `/health` | API health |
| `/projects` | Project metadata |
| `/sites` | Federated site registry |
| `/schema/requirements` | Required data schema |
| `/federation/summary` | Federated aggregate metrics |
| `/federation/history` | Federated training rounds |
| `/digital-twin/patient-risks` | Patient risk vectors |
| `/causal/summary` | Lifestyle contributor summary |
| `/causal/model-card` | Causal DAG and assumptions |
| `/causal/counterfactuals` | Counterfactual simulation rows |
| `/evaluation/model-card` | Disease-risk model card |

## Frontend Routes

| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/dashboard` | Live command center |
| `/federation` | Federated training story |
| `/risks` | Patient search and risk ranking |
| `/patients/[patientId]` | Patient-level trace |
| `/causes` | Causal evidence and assumptions |
| `/simulations` | Counterfactual lab |
| `/model-card` | Model evaluation |

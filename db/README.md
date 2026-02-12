# Database - Restaurant Luxe

## Migrations

Run migrations in order via pgAdmin at url://your_pgadmin_domain_name

| File | Description |
|------|-------------|
| `0001_init.sql` | Initial schema - all core tables |

## Running Migrations

1. Open pgAdmin at url://your_pgadmin_domain_name
2. Connect to the `directus` database
3. Open Query Tool
4. Copy/paste the migration SQL
5. Execute (F5)

## Schema Overview

### Core
- `restaurants` - Tenant isolation
- `collaborateurs` - Employees
- `disponibilites` - Weekly availability

### Time Tracking (IA1)
- `rh_pointages` - Clock in/out
- `rh_pauses` - Break periods
- `rh_absences` - Absence requests

### Checklists (IA2/IA3)
- `checklist_modeles` - Templates
- `checklist_items` - Questions
- `checklist_executions` - Instances
- `checklist_reponses` - Responses

### Maintenance (IA2)
- `maintenance_anomalies` - Equipment issues

### HR (IA4)
- `rh_onboarding` - Onboarding progress
- `rh_onboarding_etapes` - Weekly steps
- `rh_evaluations` - Evaluations
- `rh_evaluation_criteres` - Criteria scores

### Operations
- `transitions_manager` - Shift handoff

### Suppliers (IA5)
- `fournisseurs` - Supplier contacts

## Naming Rules

- **Language**: French ASCII (no accents)
- **Style**: snake_case
- **Audit columns**: `cree_le`, `cree_par`, `modifie_le`, `modifie_par`

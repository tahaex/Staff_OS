# Assumptions - Restaurant Luxe

This document tracks all design decisions and assumptions made during development.

---

## Database

### Tenant Isolation
- **Assumption**: Single restaurant initially ("Restaurant Luxe")
- **Decision**: All tables include `restaurant_id` for future multi-tenant support
- **Rationale**: Avoid schema changes when expanding to multiple locations

### Shifts
- **Assumption**: Three standard shifts per day
- **Values**: `ouverture` (opening), `transition` (midday), `fermeture` (closing)
- **Constraint**: One pointage per employee per shift per day

### User Roles
- **Assumption**: Three-tier role system
- **Values**: `equipier` (employee), `manager`, `admin`
- **Mapping to Directus**: Created as Directus roles with matching permissions

---

## Time Tracking (IA1)

### Clock In/Out
- **Assumption**: Employees clock in at shift start, out at shift end
- **Decision**: Breaks are tracked separately in `rh_pauses` table
- **Calculation**: `heures_travaillees = (depart - arrivee) - sum(pauses)`

### Validation Workflow
1. Employee clocks in/out (status: `en_cours` -> `termine`)
2. Manager validates (status: `valide`) or corrects (status: `corrige`)
3. Anomalies flagged for review (status: `anomalie`)

---

## Checklists (IA2/IA3)

### HACCP Structure
- **Templates** (`checklist_modeles`): Define what to check
- **Items** (`checklist_items`): Individual questions/checks
- **Executions**: Daily instances per shift
- **Responses**: Actual answers with optional photos

### Response Types
- `oui_non`: Boolean (Yes/No)
- `texte`: Free text
- `photo`: Required photo upload
- `temperature`: Numeric with min/max validation
- `nombre`: Numeric count

---

## HR (IA4)

### Onboarding Duration
- **Assumption**: Default 4-week onboarding period
- **Structure**: Weekly skill validation per workstation

### Evaluation Criteria
- **Levels**: `neant` (not applicable), `en_cours` (learning), `maitrise` (mastered)
- **Based on**: Actual evaluation forms from requirements docs

---

## UI/UX

### Language
- **Code**: English
- **Database**: French (ASCII only)
- **UI Text**: French
- **No emojis**: Lucide icons only

### Forms
- **All create/edit in popins**: Dialog, Sheet, Drawer, or Popover
- **No inline editing**: Consistent popin pattern everywhere

---

## Future Considerations

### IA9 - AI Agent
- RAG capability will index Nextcloud documents
- Action execution via n8n workflows
- WhatsApp integration for manager notifications

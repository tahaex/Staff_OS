# Directus Configuration Guide

> Restaurant Luxe - Backend CMS Configuration

## Access URLs

| Service | URL |
|---------|-----|
| Directus Admin | url://your_directus_domain_name |
| pgAdmin | url://your_pgadmin_domain_name |

---

## 1. Why Directus?
We chose **Directus** as the Backend/Headless CMS.

*   **Rationale**: It wraps our standard PostgreSQL database with a powerful API and Admin UI instantly. Unlike Firebase, we own the data (SQL). Unlike Strapi, it doesn't force a specific schema structure.
*   **Role**: Handles User Management, HR Data, Shifts, and Content (Menu).

### Alternatives Considered
*   **Strapi**: Good, but stores data in a complex format. Directus keeps the SQL clean.
*   **Supabase**: Excellent, but more focused on "Backend as a Service" for devs. Directus offers a better UI for *non-technical* Restaurant Managers.
*   **WordPress**: Too monolithic and plugins are a security nightmare.

---

## User Roles

| Role | Description | Access Level |
|------|-------------|--------------|
| **Administrator** | Full system access | All CRUD on all collections |
| **Manager** | Restaurant management | CRUD on operational data |
| **Employe** | Employee kiosk access | Read + Create pointages only |

---

## Directus Users

| Email | Role | Linked Collaborateur |
|-------|------|---------------------|
| admin@example.com | Administrator | Taha Super Admin |
| taha@test.com | Manager | Taha Admin |
| bernard@demo.com | Employe | Employee 1 |
| flavien@demo.com | Employe | Employee 2 |

---

## Collections (Tables)

### Core
- `restaurants` - Tenant isolation (1 restaurant for now)
- `collaborateurs` - Employees, linked to `directus_users`
- `disponibilites` - Weekly availability

### Time Tracking (IA1)
- `rh_pointages` - Clock in/out records
- `rh_pauses` - Break periods
- `rh_absences` - Absence requests

### Checklists (IA2/IA3)
- `checklist_modeles` - Templates
- `checklist_items` - Questions
- `checklist_executions` - Daily instances
- `checklist_reponses` - Answers

### Maintenance
- `maintenance_anomalies` - Equipment issues

### HR (IA4)
- `rh_onboarding` - Onboarding tracking
- `rh_onboarding_etapes` - Weekly steps
- `rh_evaluations` - Performance reviews
- `rh_evaluation_criteres` - Review criteria

### Planning (IA7)
- `plannings` - Employee schedules

### Operations
- `transitions_manager` - Shift handoff notes
- `fournisseurs` - Supplier contacts

---

## Permission Matrix

### Employe Role

| Collection | Create | Read | Update | Delete |
|------------|:------:|:----:|:------:|:------:|
| restaurants | - | All | - | - |
| collaborateurs | - | All | - | - |
| rh_pointages | Yes | All | - | - |
| rh_pauses | Yes | All | - | - |
| rh_absences | Yes | Own | - | - |
| Others | - | - | - | - |

### Manager Role

| Collection | Create | Read | Update | Delete |
|------------|:------:|:----:|:------:|:------:|
| restaurants | - | All | - | - |
| collaborateurs | Yes | All | Yes | - |
| rh_pointages | Yes | All | Yes | - |
| rh_pauses | Yes | All | Yes | Yes |
| rh_absences | Yes | All | Yes | - |
| checklist_* | Yes | All | Yes | - |
| maintenance_* | Yes | All | Yes | - |
| transitions_* | Yes | All | Yes | - |

---

## Key Relationships

```
directus_users (1) -----> (1) collaborateurs.directus_user_id
restaurants (1) ---------> (N) collaborateurs.restaurant_id
collaborateurs (1) ------> (N) rh_pointages.collaborateur_id
rh_pointages (1) --------> (N) rh_pauses.pointage_id
checklist_modeles (1) ---> (N) checklist_items.modele_id
checklist_modeles (1) ---> (N) checklist_executions.modele_id
```

---

## API Access

For Next.js integration:

```typescript
// Public client
const directus = createDirectus('url://your_directus_domain_name').with(rest())

// With static token (for server-side)
// Create token in: Settings → Access Tokens
```

---

## Notes

1. **Badgeuse** will use a service token, not user authentication
2. **Row-level security** handled in Next.js code, not Directus
3. **Admin Dashboard** uses Directus authentication for managers

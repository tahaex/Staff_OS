# PostgreSQL Configuration Guide

> Restaurant Luxe - Primary Database

## 1. Why PostgreSQL?
We chose **PostgreSQL** as the Source of Truth.

*   **Rationale**: The world's most advanced open-source Relational Database. It is rock-solid, supports JSON types (for Directus), and has a massive ecosystem.
*   **Role**: Stores **ALL** structured data (Users, Shifts, Checklists, Directus Config). It is the "Hard Disk".

### Alternatives Considered
*   **MySQL / MariaDB**: Good, but Postgres handles complex queries and JSON data (required by Directus) much better.
*   **MongoDB**: NoSQL. Rejected because restaurant data (Staff, Shifts, Inventory) is highly relational. We need SQL joins.
*   **SQLite**: Good for small apps, but cannot handle multiple concurrent users safely in production.

---

## Access URLs

| Service | Access Type | URL |
|---------|-------------|-----|
| **Direct Connection** | Internal (Docker) | `YOUR_SERVER_IP:5432` |
| **pgAdmin UI** | Public (Tunnel) | `url://your_pgadmin_domain_name` |

---

## Credentials (Default)

| User | Database | Context |
|------|----------|---------|
| `directus` | `directus` | Main Application Data |
| `postgres` | `postgres` | Superuser / Maintenance |

---

## Infrastructure
*   **Hostname**: `docker-host` (LXC Container - Managed by Directus Container)
*   **Docker Image**: `postgis/postgis:13-3.1` (Includes GIS extensions if needed for maps).
*   **Volume**: `./database:/var/lib/postgresql/data`
*   **Backups**: Critical. Handled via Proxmox Snapshots of LXC Container.

---

## Schemas
*   `public`: Default schema where Directus stores its tables.
*   Directus System Tables: `directus_users`, `directus_files`, etc.
*   Business Tables: `rh_pointages`, `restaurants`, etc.

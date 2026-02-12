# Next.js Configuration Guide

> Restaurant Luxe - Frontend Application (The Body)

## 1. Why Next.js?
We chose **Next.js 14 (App Router)** as the Frontend Framework.

*   **Rationale**: It is the React standard for Full-Stack Web Apps. It handles "Server Side Rendering" (SEO/Performance) and API Routes (Backend) in a single project.
*   **Role**: Provides the User Interface for Managers (Dashboard) and Employees (Badgeuse/Chat).

### Alternatives Considered
*   **Create React App (CRA)**: Obsolete. Poor SEO and no backend capabilities.
*   **Vue / Nuxt**: Excellent, but the React ecosystem (Shadcn UI, Tailwind) is currently richer for rapid dashboard development.
*   **SvelteKit**: Very fast, but fewer developers know it accurately compared to React.

---

## Architecture Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Core** | React 18 / Next.js 14 | Component Logic & Routing |
| **Styling** | Tailwind CSS | Utility-first styling |
| **Components** | Shadcn UI | Accessible, premium UI components |
| **Icons** | Lucide React | Consistent iconography |

---

## Environment Variables (`.env`)

| Variable | Description | Example / Note |
|----------|-------------|----------------|
| `DIRECTUS_URL` | CMS Api URL | `url://your_directus_domain_name` |
| `DIRECTUS_STATIC_TOKEN` | Server-side Admin Token | `**************` |
| `N8N_EMPLOYEE_CHAT_WEBHOOK`| AI Chat Endpoint | `url://your_n8n_domain_name/webhook/...` |

---

## Development & Build
*   **Dev Server**: `npm run dev` (Port 3000)
*   **Build**: `npm run build` (Creates `.next` optimized folder)
*   **Deployment**: Can be deployed to Vercel (Zero Config) or Docker (Self-Hosted).

---

## Key Directories
*   `apps/web/src/app/(dashboard)`: Protected Admin Area.
*   `apps/web/src/app/badgeuse`: Employee Kiosk Area.
*   `apps/web/src/components/ui`: Shadcn UI Reusable Components.

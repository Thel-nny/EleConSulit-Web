# EleConSulit Admin Web

Web-based **System Administrator Interface** for **EleConSulit**, an ESP32-S3-CAM and OCR-based system for submeter reading, bill forecasting, and automated tenant billing in Iloilo City rental properties.

The web interface is exclusively for system administrators. It allows administrators to:

- Monitor registered ESP32-S3-CAM devices and their connectivity status.
- Inspect uploaded meter images and extracted kWh readings.
- Review reading validation results and identify abnormal or low-confidence readings.
- Monitor device-related alerts, such as offline devices, failed uploads, and possible camera obstruction or repositioning.
- Manage device installation, inspection, maintenance, repair, and replacement records.
- View relevant user information and system activity records.
- Access system settings and the administrator guide.

The backend API is maintained in a separate repository: [EleConSulit-Backend](https://github.com/Thel-nny/EleConSulit-Backend).

The backend is responsible for database operations, authentication, business logic, image processing, OCR, and API endpoints. This project focuses on the administrator-facing web interface.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Prerequisites](#prerequisites)
4. [Getting Started](#getting-started)
5. [Environment Variables](#environment-variables)
6. [Connecting to the Backend](#connecting-to-the-backend)
7. [Scripts](#scripts)
8. [Coding Conventions](#coding-conventions)
9. [Building and Deployment](#building-and-deployment)
10. [Team Workflow](#team-workflow)
11. [Troubleshooting](#troubleshooting)
12. [Team](#team)

---

## Tech Stack

| Technology      | Purpose                                                 |
| --------------- | ------------------------------------------------------- |
| Next.js         | Admin web application framework                         |
| TypeScript      | Type-safe development                                   |
| Tailwind CSS    | Styling                                                 |
| shadcn/ui       | UI components                                           |
| Lucide React    | Icons                                                   |
| Axios           | HTTP requests to the Python backend                     |
| TanStack Query  | Server-state management, caching, and API data fetching |
| React Hook Form | Form management                                         |
| Zod             | Form and input validation                               |
| Python Backend  | REST API and business logic                             |
| PostgreSQL      | Application database managed by the backend             |

> **Next.js changes often.** Refer to the official documentation for the version used by this project: https://nextjs.org/docs.

---

## Project Structure

```text
EleConSulit-Admin/
├── src/
│   ├── app/                    # Pages and routes
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Entry page / redirect
│   │   ├── (auth)/             # Login and authentication pages
│   │   └── (admin)/            # Administrator pages
│   │       ├── layout.tsx      # Admin layout (sidebar, header)
│   │       ├── dashboard/      # System overview
│   │       ├── devices/        # ESP32-S3-CAM device management
│   │       ├── readings/       # Meter reading monitoring
│   │       ├── alerts/         # Device and reading alerts
│   │       ├── users/          # User management
│   │       ├── audit-logs/     # System activity records
│   │       ├── settings/       # System settings
│   │       └── manual/         # Administrator guide
│   ├── components/             # Reusable UI components
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── layout/             # Sidebar, header, navigation
│   │   └── shared/             # Shared components
│   ├── features/               # Feature-specific logic and components
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── devices/
│   │   ├── readings/
│   │   ├── alerts/
│   │   ├── users/
│   │   └── audit-logs/
│   ├── lib/                    # Shared utilities and configuration
│   │   ├── api-client.ts       # API client for the Python backend
│   │   ├── auth.ts             # Authentication utilities
│   │   └── utils.ts            # General utility functions
│   ├── hooks/                  # Custom React hooks
│   ├── types/                  # Shared TypeScript types
│   └── config/                 # Application configuration
├── public/                     # Static assets (images, icons, manuals)
├── .env.example                # Template for local environment variables
├── next.config.ts              # Next.js configuration
├── package.json
└── tsconfig.json
```

The structure may change as the project develops.

Rules:

- Keep route-specific pages and layouts inside `src/app/`.
- Place reusable UI components inside `src/components/`.
- Keep feature-specific components and logic organized inside `src/features/`.
- All backend API requests should go through the shared API client instead of being implemented separately in individual pages.
- Do not duplicate backend business logic or database operations in this project. Those responsibilities belong to the Python backend.
- Do not create a separate database connection or Prisma schema in this repository unless the architecture is intentionally changed.

---

## Prerequisites

- [Node.js](https://nodejs.org/) (current LTS version)
- [npm](https://www.npmjs.com/)
- [Git](https://git-scm.com/)
- A code editor such as [Visual Studio Code](https://code.visualstudio.com/)
- The Python backend running locally or on its deployed hosting service (see the backend README)

---

## Getting Started

```powershell
# 1. Clone the repository
git clone <ADMIN-REPOSITORY-URL>
cd EleConSulit-Admin

# 2. Install dependencies
npm install

# 3. Create your local environment file
copy .env.example .env.local

# 4. Configure the backend API URL in .env.local

# 5. Start the development server
npm run dev
```

Open http://localhost:3000 in your browser.

Make sure the Python backend is running and accessible before testing features that require backend data.

---

## Environment Variables

Copy `.env.example` to `.env.local`. The `.env.local` file is gitignored and should not be committed.

| Variable      | Example                      | Description                                                                               |
| ------------- | ---------------------------- | ----------------------------------------------------------------------------------------- |
| `API_URL`     | `http://localhost:8000`      | Base URL of the Python backend API                                                        |
| `AUTH_SECRET` | `<local-development-secret>` | Secret used by the web application's authentication/session implementation, if applicable |

The actual environment variables depend on the backend API and authentication implementation.

**Never expose secret keys, passwords, database credentials, or private tokens through variables prefixed with `NEXT_PUBLIC_`.** Variables with this prefix are exposed to the browser.

After changing environment variables, restart the development server.

---

## Connecting to the Backend

The administrator web interface communicates with the shared Python backend API. It does not connect directly to the PostgreSQL database.

| Where the web app runs              | Example backend URL                          |
| ----------------------------------- | -------------------------------------------- |
| Local development                   | `http://localhost:8000`                      |
| Backend running on another computer | `http://<computer-LAN-IP>:8000`              |
| Deployed backend                    | `https://<your-render-service>.onrender.com` |

The actual URL and port must match the backend configuration.

The Next.js application should use the backend's existing API endpoints for operations such as:

- Authentication and administrator account access.
- Retrieving device information and connectivity status.
- Retrieving meter images and extracted readings.
- Viewing reading validation results and alerts.
- Recording device maintenance activities.
- Retrieving user information and audit logs.
- Managing supported system settings.

All API endpoint paths and request formats must follow the implementation in the [EleConSulit-Backend](https://github.com/Thel-nny/EleConSulit-Backend) repository.

Important:

- Use the backend's actual API URL and endpoint definitions.
- Do not duplicate API functionality that already exists in the backend.
- Follow the backend's authentication mechanism when sending protected requests.
- Ensure that the backend allows requests from the web application's origin through its CORS configuration when browser requests are used directly.

---

## Scripts

| Command            | What it does                         |
| ------------------ | ------------------------------------ |
| `npm run dev`      | Start the Next.js development server |
| `npm run build`    | Build the application for production |
| `npm run start`    | Start the production server          |
| `npm run lint`     | Run ESLint                           |
| `npx tsc --noEmit` | Check TypeScript types               |

The available scripts depend on the project's `package.json`. Run the appropriate checks before opening a pull request.

### Adding a package

Use:

```powershell
npm install <package-name>
```

For development dependencies:

```powershell
npm install -D <package-name>
```

Before adding a package, check whether the functionality is already available through the existing dependencies.

---

## Coding Conventions

- Use TypeScript and define appropriate types for API responses, component props, and application data.
- Avoid `any` unless there is a valid reason.
- Use the shared API client for backend requests. Avoid implementing separate `fetch` calls throughout the application.
- Use reusable components for common UI elements such as tables, forms, dialogs, and status indicators.
- Keep feature-specific logic organized inside the corresponding `src/features/` directory.
- Use Server Components by default. Add `"use client"` only when client-side interactivity or browser APIs are needed.
- Handle API loading, empty, and error states properly.
- Display device connectivity and meter-reading statuses clearly.
- Show the timestamp of the last successful device communication or valid meter reading when applicable.
- Preserve the original meter images and associated reading information when displaying reading records.
- Do not present unvalidated or low-confidence OCR results as confirmed readings.
- Follow consistent naming conventions: PascalCase for component files (`DeviceTable.tsx`) and camelCase for utilities (`formatDate.ts`).
- Follow the backend's role-based authorization rules. Hiding a button in the frontend does not replace backend permission checks.

---

## Building and Deployment

The application can be built locally before deployment.

```powershell
# 1. Install dependencies
npm install

# 2. Check TypeScript types
npx tsc --noEmit

# 3. Run lint checks
npm run lint

# 4. Create a production build
npm run build

# 5. Start the production server locally
npm run start
```

The web application can be deployed using a hosting platform such as [Vercel](https://vercel.com/).

Before deploying:

- Configure the production backend API URL.
- Set the required environment variables in the hosting platform.
- Ensure the backend accepts requests from the deployed web application's origin when applicable.
- Verify that administrator authentication and authorization work correctly.
- Test device monitoring, meter reading retrieval, alerts, and maintenance operations against the deployed backend.

The backend and web interface are deployed independently.

---

## Team Workflow

We use Scrum with two-week sprints (see Section 3.1 of the manuscript).

### Branches

- `main` is protected. All changes go through a pull request with at least one review.
- One branch per task: `feature/<short-name>`, `fix/<short-name>`, or `chore/<short-name>`.

Examples:

```text
feature/admin-dashboard
feature/device-management
feature/meter-reading-monitoring
fix/device-status-display
chore/update-dependencies
```

### Commit messages

```text
[Type] [Name] Short description
```

Examples:

```text
[Feature] [Sean] Add device management page
[Feature] [Regine] Implement administrator dashboard
[Fix] [Sean] Correct meter reading status display
```

### Definition of Done

A task is done when its acceptance criteria are met, another member approves the pull request, it is merged into `main`, and the implemented feature has been tested with the backend.

---

## Troubleshooting

| Problem                                 | Fix                                                                                                                              |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `Failed to fetch` or network error      | Check the backend URL, confirm that the Python backend is running, and verify CORS settings if making browser requests directly. |
| Backend returns `404`                   | Check whether the requested API endpoint exists and whether its path matches the backend implementation.                         |
| Backend returns `401` or `403`          | Check the administrator's authentication session, token, and permissions.                                                        |
| `.env.local` changes have no effect     | Restart the Next.js development server.                                                                                          |
| Page displays no device or reading data | Check the backend connection and inspect the API response for errors.                                                            |
| Production build fails                  | Run `npx tsc --noEmit` and `npm run lint` to identify possible issues.                                                           |
| Changes are not reflected               | Restart the development server and clear the browser cache if necessary.                                                         |

---

## Team

| Member                | Scrum Role    | Area                                             |
| --------------------- | ------------- | ------------------------------------------------ |
| Regine Therese Barte  | Product Owner | Requirements, UI design, user acceptance testing |
| Thelanny Maguillano   | Scrum Master  | Server, database, billing logic                  |
| Prince Cedrik Herrera | Developer     | ESP32-S3-CAM hardware, firmware, OCR             |
| Sean Ashton Regalado  | Developer     | Mobile application                               |

Central Philippine University, Department of Software Engineering, Capstone 2026–2027.

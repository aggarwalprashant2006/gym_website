# Iron Temple Fitness — Full-Stack Gym Manager

Full-stack gym website and management platform built with **React + Tailwind CSS**, **Spring Boot (Java)**, and **SQL (MySQL 8 / SQL-mode H2)**.

## Folder Structure

```text
gym1/
├── frontend/                   # React + Vite + Tailwind CSS + 3D motion UI
│   ├── public/img/             # Local fallback workout/trainer images
│   ├── src/
│   │   ├── api/client.js       # REST API client with Bearer token auth
│   │   ├── components/         # TopBar, NavDrawer, TiltCard, OfferRail, PlansGrid, MapCard, etc.
│   │   ├── pages/              # HomePage, ProgramsPage, AboutPage, LoginPage, Owner/Trainer/Client/Admin dashboards
│   │   ├── utils/              # Formatting, 3D/photo helpers, PDF receipt & report generators
│   │   └── index.css           # Tailwind directives + 3D perspective/flip/drawer animations
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js          # Dev proxy (/api -> :8080) + build output to backend/src/main/resources/static
├── backend/                    # Spring Boot 3.4 + Spring Data JPA REST API
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/irontemple/gym/
│       │   ├── config/         # AuthInterceptor, WebConfig (CORS), DataInitializer, GlobalExceptionHandler
│       │   ├── controller/     # Auth, Public, Dashboard, Offer/Content, Owner, Operations, Admin REST APIs
│       │   ├── model/          # JPA @Entity classes mapped to SQL tables
│       │   ├── repository/     # Spring Data JPA repositories & JPQL queries
│       │   └── service/        # PinHashService (SHA-256), TokenService (HMAC), GymStateService
│       └── resources/
│           ├── application.properties        # Default SQL (file-backed H2 in MySQL mode)
│           └── application-mysql.properties  # External MySQL 8 profile
├── database/
│   ├── schema.sql              # MySQL 8 relational schema (tables, foreign keys, indexes)
│   └── seed.sql                # Initial gym config, default roles, plans & starter offer
├── .env.example                # Environment variable template
├── run.bat                     # Build frontend & launch Spring Boot (Windows)
├── run.sh                      # Build frontend & launch Spring Boot (macOS/Linux)
└── README.md
```

## Setup & Run Guide

### Option A: Quick Start (Spring Boot + Embedded File-Backed SQL + React)
No external database setup required—uses file-backed SQL (`./backend/data/gymdb`) in MySQL compatibility mode and serves the compiled React + Tailwind frontend on port `8080`:

```powershell
# 1. Build React + Tailwind frontend into backend static resources
cd frontend
npm install
npm run build

# 2. Build & run Spring Boot backend
cd ..\backend
mvn spring-boot:run
```
Or simply run `run.bat` (Windows) / `./run.sh` (macOS/Linux).

### Option B: External MySQL 8 + Separate Dev Servers
1. **Initialize MySQL 8 Database:**
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p < database/seed.sql
   ```
2. **Start Spring Boot Backend (MySQL profile on `:8080`):**
   Set environment variables (see `.env.example`):
   ```powershell
   $env:SPRING_PROFILES_ACTIVE = "mysql"
   $env:DB_URL = "jdbc:mysql://localhost:3306/gym_manager?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
   $env:DB_USER = "root"
   $env:DB_PASSWORD = "your_mysql_password"
   cd backend
   mvn spring-boot:run
   ```
3. **Start React + Tailwind Dev Server (`:5173`, proxied to `:8080`):**
   ```powershell
   cd frontend
   npm run dev
   ```
   Open `http://localhost:5173` (hot reload) or `http://localhost:8080` (production bundle).

## Default Login Credentials

| Role | Mobile Number | PIN | Capabilities |
| :--- | :--- | :--- | :--- |
| **Owner** | *(not required)* | `1234` | Revenue, reports, members, UPI approvals, trainers, batches, plans, site content |
| **Trainer** | `9876543211` | `5678` | Live offers & promotions manager, featured announcement/headline editor, availability, batches, messages |
| **Client** | `9876543210` | `0000` | Membership status, PDF receipts, UPI QR payment, referrals, trainer messaging |
| **Admin** | *(not required)* | `0000` | Maintenance mode, feature toggles, theme accent, PIN resets, SQL backup & cleanup |

## Verification Endpoints

- **App URL:** `http://localhost:8080/`
- **Health Check:** `http://localhost:8080/health` → `{"status":"ok","service":"gym-manager-api","database":"sql"}`
- **Public Bootstrap API:** `http://localhost:8080/api/public/bootstrap`

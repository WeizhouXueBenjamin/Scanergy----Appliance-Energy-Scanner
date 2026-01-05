# Scanergy - Appliance Energy Scanner
<a id="top"></a>
A web-based application that extracts electrical specification data from appliance images using OCR technology, allowing users to scan, manage, and export appliance energy information efficiently.

---

## 📋 Table of Contents

- [Project Management](#project-management)
- [Description](#description)
- [Technologies](#technologies)
- [Installation & Setup](#installation--setup)
- [Usage Examples](#usage-examples)
- [Deployment](#deployment)
- [Testing](#testing)
- [Future Plans](#future-plans)
- [Acknowledgements](#acknowledgements)

---
<a id="project-management"></a>
## 🔗 Project Management

**Project Board & Issues**: [Jira Board](https://aucklanduni-team-m6.atlassian.net/jira/software/projects/CS/boards/67)

**Repository**: [GitHub - Team 26](https://github.com/uoa-compsci399-s2-2025/capstone-project-s2-2025-team-26-1)

---
<a id="description"></a>
## 📖 Description

**Scanergy** (Project 17: Appliance Energy Scanner) is a full-stack web application designed for LuxSolar to streamline the process of collecting and managing electrical appliance data. The application:

- 📸 **Scans** appliance labels and energy rating stickers using image upload
- 🤖 **Extracts** electrical specifications via OCR (Optical Character Recognition) and converts them to structured JSON
- ✏️ **Allows manual corrections** and validation of extracted data
- 🔗 **Links readings** to canonical database entities (Voltage, Appliance, ApplianceVoltage)
- 🛠️ **Provides admin tools** for preview, inline editing, and CSV export
- 📱 **Accessible** on both mobile and desktop browsers

The application helps organizations efficiently catalog appliance energy data for compliance, analysis, and reporting purposes.

**Final Report**: [Google Drive](https://docs.google.com/document/d/1nnfDLOwfLYuixmBq1BaZHEFwmtxfLkxa/edit?usp=sharing&ouid=116404257300064841223&rtpof=true&sd=true)

---
<a id="technologies"></a>
## 🛠️ Technologies

### **Frontend**
| Technology | Version | Purpose |
|------------|---------|---------|
| React | ^18.3.1 | UI framework |
| TypeScript | ^5.2.2 | Type-safe JavaScript |
| Vite | ^7.1.2 | Build tool & dev server |
| TanStack Router | 1.19.1 | Routing library |
| TanStack Query | ^5.28.14 | Data fetching & caching |
| Chakra UI | ^3.27.0 | Component library |
| React Hook Form | 7.62.0 | Form management |
| Axios | 1.9.0 | HTTP client |
| Lucide React | ^0.544.0 | Icon library |
| Node.js | ≥18.0.0 | Runtime environment |

### **Backend**
| Technology | Version | Purpose |
|------------|---------|---------|
| Python | ≥3.10, <3.13 | Programming language |
| FastAPI | ^0.114.2 | Web framework |
| SQLModel | ^0.0.21 | ORM (SQLAlchemy + Pydantic) |
| PostgreSQL | 17 | Relational database |
| Alembic | ^1.12.1 | Database migrations |
| Pydantic | >2.0 | Data validation |
| OpenAI API | latest | OCR processing |
| Passlib | ^1.7.4 | Password hashing |
| PyJWT | ^2.8.0 | JWT authentication |
| Python-multipart | ^0.0.7 | File upload handling |

### **DevOps & Infrastructure**
- **Docker** & **Docker Compose** - Containerization
- **AWS EC2** - Cloud hosting
- **Traefik** - Reverse proxy & load balancer
- **PostgreSQL** - Database (containerized)
- **Adminer** - Database administration UI

### **Testing & Quality**
- **pytest** - Backend unit testing
- **Vitest** - Frontend unit testing
- **Playwright** - End-to-end testing
- **Biome** - Linting & formatting
- **Coverage.py** - Code coverage

---
<a id="installation--setup"></a>
## 💻 Installation & Setup

### **Prerequisites**

Ensure the following are installed on your system:
- **Python** 3.10+ (recommended 3.11+)
- **Node.js** 18+ and npm
- **Docker** & **Docker Compose** (optional, for containerized deployment)
- **PostgreSQL** 17 (if running locally without Docker)
- **Git** (for cloning the repository)

---

### **Option 1: Local Development Setup (Windows)**

#### **1. Clone the Repository**
```powershell
git clone https://github.com/uoa-compsci399-s2-2025/capstone-project-s2-2025-team-26-1.git
cd capstone-project-s2-2025-team-26-1
```

#### **2. Configure Environment Variables**
Create a `.env` file in the project root with the following variables:

```env
# Domain Configuration
DOMAIN=localhost
FRONTEND_HOST=http://localhost:5173

# Environment
ENVIRONMENT=local
VITE_ENV=local

# Project
PROJECT_NAME="Scanergy"
STACK_NAME=scanergy-local

# Backend
BACKEND_CORS_ORIGINS="http://localhost,http://localhost:5173"
SECRET_KEY=your-secret-key-here
FIRST_SUPERUSER=admin@example.com
FIRST_SUPERUSER_PASSWORD=adminpassword

# Database
POSTGRES_SERVER=localhost
POSTGRES_PORT=5432
POSTGRES_DB=app
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your-db-password

# Optional: OpenAI API (for OCR)
OPENAI_API_KEY=your-openai-api-key

# Docker Images (for production)
DOCKER_IMAGE_BACKEND=your-backend-image
DOCKER_IMAGE_FRONTEND=your-frontend-image
```

#### **3. Backend Setup**

```powershell
# Create and activate Python virtual environment
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Install dependencies
pip install -r backend\requirements.txt

# Run database migrations
cd backend
alembic upgrade head
cd ..
```

#### **4. Frontend Setup**

```powershell
cd frontend
npm install
cd ..
```

#### **5. Start PostgreSQL Database**

If not using Docker, ensure PostgreSQL is running locally on port 5432.

#### **6. Run the Application**

**Backend** (from project root):
```powershell
.\.venv\Scripts\Activate.ps1
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend** (in a new terminal):
```powershell
cd frontend
npm run dev
```

**Access the application**:
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

---

### **Option 2: Docker Compose Setup**

#### **1. Clone the Repository**
```bash
git clone https://github.com/uoa-compsci399-s2-2025/capstone-project-s2-2025-team-26-1.git
cd capstone-project-s2-2025-team-26-1
```

#### **2. Configure Environment**
Update the `.env` file with appropriate values for your environment.

#### **3. Build and Run**
```bash
docker compose up --build
```

This will start:
- PostgreSQL database (port 5432)
- Backend API (port 8000)
- Frontend (port 5173)
- Adminer database UI (configured via Traefik)

**Access the application**:
- Frontend: http://localhost:5173 (or your configured DOMAIN)
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

---

### **Dependency Management**

**To view installed Python packages**:
```powershell
.\.venv\Scripts\Activate.ps1
pip freeze
```

**To view installed Node packages**:
```bash
cd frontend
npm ls --depth=0
```

---
<a id="usage-examples"></a>
## 📸 Usage Examples

### **Mobile Video Demo**

https://github.com/user-attachments/assets/8503354f-5750-4cbb-8a2f-789071c9f738

*Note: Desktop view is similar with minor design adaptations for larger screens.*

### **Key Features**

1. **Upload Appliance Image** - Take or upload a photo of an appliance label
2. **OCR Processing** - Automatic extraction of electrical specifications
3. **Manual Review** - Edit and validate extracted data
4. **Database Linking** - Associate scanned data with canonical appliance records
5. **Export Data** - Download appliance data as CSV for reporting
6. **Admin Dashboard** - Manage appliances, voltages, and scanned records

---
<a id="deployment"></a>
## 🌐 Deployment

**Production URL**: [http://3.106.34.76:5173/](http://3.106.34.76:5173/)

**API Documentation**: http://3.106.34.76:5173/docs

**Hosting Details**:
- **Platform**: AWS EC2 (Amazon Linux 2)
- **Containerization**: Docker & Docker Compose
- **Components**:
  - Frontend container (React/Vite)
  - Backend container (FastAPI)
  - PostgreSQL database container
  - Traefik reverse proxy
  - Adminer database UI

**Availability**: The deployment will remain accessible until final marks are released (January 2026).

---
<a id="testing"></a>
## 🧪 Testing

For the latest local test commands (Windows), see [TESTING.md](./TESTING.md).

### **Backend Tests**
```powershell
# Activate virtual environment
.\.venv\Scripts\Activate.ps1

# Run all backend tests
cd backend
pytest -q

# Run with coverage
pytest --cov=app --cov-report=term-missing tests

# Run specific test file
pytest tests/services/test_openai_ocr.py
```

### **Frontend Tests**

**Unit Tests (Vitest)**:
```bash
cd frontend
npm ci
npm test              # Run once
npm run test:watch    # Watch mode
```

**E2E Tests (Playwright)**:
```bash
cd frontend
npm ci
npm run playwright:install # first time only
npm run test:e2e           # local dev server (requires local backend+DB)
npm run test:e2e:headed    # headed (debug)
# Against deployed site (no local backend needed):
npm run test:e2e:remote
```

Notes:
- Local E2E requires the backend running at http://127.0.0.1:8000, CORS allowing http://localhost:5173, and a seeded FIRST_SUPERUSER as defined in `.env`.
- Remote E2E runs a safe subset of UI tests against the deployed site; auth-dependent flows are skipped unless the environment is seeded.

### **Run All Tests**
```powershell
# From project root (runs backend pytest then frontend E2E)
.\scripts\test-all.ps1
# Backend only
.\scripts\test-all.ps1 -SkipFrontend
# Force E2E against deployed site (skips local backend/DB)
.\scripts\test-all.ps1 -UseRemote
```

Notes:
- The script attempts local E2E first: it starts the API on 127.0.0.1:8000, seeds the FIRST_SUPERUSER, and auto-starts Vite.
- If the local database is not reachable (e.g., Postgres not running), it automatically falls back to running E2E against the deployed site so the suite still completes.

---
<a id="future-plans"></a>
## 🚀 Future Plans

### **Third Party DB and Email Server**
- Database (Managed PostgreSQL)
  - Migrate from the containerized database to a managed Postgres service (e.g., AWS RDS for PostgreSQL 17).
  - Networking: place DB in private subnets; restrict access via security groups to only the backend service and bastion/admin tools.
  - High availability and backups: set up a backup routine. Define a weekly maintenance window.

- Email (Transactional Provider)
  - Choose a provider: AWS SES (in-VPC and cost‑effective)
  - Domain setup: verify sending domain. Plan an IP/domain warm‑up if sending volume increases.
  - Application config: update `.env` with SMTP parameters. Ensure `BACKEND_CORS_ORIGINS` includes the production HTTPS origins.
  - Backend integration: use existing email utilities and templates under `backend/app/email-templates`.

### **DevOps & Automation**
- Set up GitHub Actions CI/CD pipeline
- Automate testing, building, and deployment
- Implement automated database migrations on deploy
  - Secrets & configuration: move credentials to environment variables/secret manager.

### **Feature Additions**
- Support for batch image processing
- Advanced search and filtering capabilities
- Multi-language support for international markets
- Mobile native app (iOS/Android)

### **HTTPS and DNS**
- Domain & DNS
  - Acquire/assign a domain and manage DNS (e.g., Route 53).

- Traefik TLS termination
  - Use Traefik for HTTP→HTTPS redirects and TLS termination. Persist the ACME storage (for certs) in a Docker volume.
  - Issue certificates via Let’s Encrypt:
  - Update environment:
    - `.env` `DOMAIN=<yourdomain>` and `FRONTEND_HOST=https://<host>`
    - `BACKEND_CORS_ORIGINS` should list only your HTTPS origins.

### **Analytics & Reporting**
- Dashboard for energy consumption analytics
- Automated report generation
- Data visualization tools

---
<a id="acknowledgements"></a>
## 🙏 Acknowledgements

This project was made possible through the support and guidance of:

### **Academic Support**
- **Dr. Asma Shakil** - Course Lecturer, University of Auckland
- **Reuben Chung** - Progress Meeting Tutor

### **Industry Partner**
- **LuxSolar**
  - Baheer (Technical Support)
  - Antonia (Quality Test)
  - Mark (Engineering Knowledge)

### **Technologies & Resources**
- [FastAPI Documentation](https://fastapi.tiangolo.com/) - Backend framework
- [SQLModel Project](https://sqlmodel.tiangolo.com/) - Database ORM
- [OpenAI API Documentation](https://platform.openai.com/docs/) - OCR processing
- [React Documentation](https://react.dev/) - Frontend framework
- [TanStack Query & Router](https://tanstack.com/) - Data management
- [Chakra UI](https://chakra-ui.com/) - Component library
- [Playwright](https://playwright.dev/) - E2E testing

### **Development Tools**
- GitHub for version control and collaboration
- Jira for project management
- Docker for containerization
- AWS for cloud hosting

---

## 📄 License

See the [LICENSE](LICENSE) file for details.

---

## 👥 Team

**Team 26 - CS399, 2025 S2**  
- Sam kxia431@aucklanduni.ac.nz
- Neil nhua011@aucklanduni.ac.nz
- John jsar578@aucklanduni.ac.nz
- Joe zzho256@aucklanduni.ac.nz
- Weizhou wxue638@aucklanduni.ac.nz
- Miko mbac863@aucklanduni.ac.nz

Faculty of Computer Science  
University of Auckland

---

*Last Updated: October 2025*


[🔼 Back to top](#top)

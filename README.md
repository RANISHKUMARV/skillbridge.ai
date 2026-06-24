# SkillBridge AI — Intelligent Placement Readiness Analyzer

SkillBridge AI is a full-stack web application designed to help engineering students assess their readiness for campus placements. Unlike generic platforms, it maps specific skill gaps across software and hardware domains (such as VLSI or Embedded Systems), checks resumes against applicant tracking system (ATS) filters, evaluates HR communication drafts using rule-based metrics, and models placement forecasts via an interactive **What-If Placement Simulator**.

It also provides a Training & Placement Officer (TPO) dashboard equipped with cohort metrics, gap heatmap matrices, and CSV data reports.

---

## 🛠️ Technology Stack

*   **Frontend**: React (Vite), Tailwind CSS, React Router, Recharts, Axios
*   **Backend**: Node.js, Express (REST API), JWT + bcrypt role auth
*   **Database**: MongoDB with Mongoose
*   **File parsing**: Multer (in-memory uploads), pdf-parse (text parsing rules)

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have Node.js (version 18+ or 24+) installed on your machine.

### 2. Environment Configuration
Create a `.env` file in the root workspace directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/skillbridge_ai
JWT_SECRET=supersecretjwtkeyforplacementreadiness
```
> 💡 **No MongoDB installed?** No problem! The application will automatically boot a programmatic **in-memory MongoDB database server** on start if your local database service is stopped or missing. It will also auto-seed the database, so the app is fully functional out-of-the-box.

### 3. Installation
From the root workspace folder, install all monorepo dependencies for root, backend, and client packages using the custom installation script:
```bash
npm run install-all
```

### 4. Running the Application
Start the frontend client and backend Express server concurrently in development mode using one command:
```bash
npm run dev
```
The application will be accessible at:
*   **React Frontend**: `http://localhost:5173`
*   **Express Backend**: `http://localhost:5000`

---

## 🔑 Demo & Seed Accounts

The database is pre-seeded with test data so that the dashboards are populated on first boot.

*   **Admin / TPO Account**:
    *   **Email**: `admin@skillbridge.ai`
    *   **Password**: `Admin@123`
*   **Sample Student Accounts** (representing various branches, years, CGPAs, and tracks):
    *   **Arjun Mehta (CSE, 4th Year)**: `arjun@gmail.com` / `Student@123`
    *   **Priyanka Sen (ECE, 4th Year)**: `priyanka@gmail.com` / `Student@123`
    *   **Rahul Sharma (Mechanical, 3rd Year)**: `rahul@gmail.com` / `Student@123`

---

## 📐 Scoring Formulas & Rule Heuristics

All metrics in this version are rule-based/deterministic.

### 1. Composite Placement Readiness Score
We compute a weighted average using these exact ratios:
*   **Technical Skills**: 35%
*   **Resume**: 20%
*   **Projects**: 15% (calculated based on count + descriptive keywords + metric outcomes)
*   **Communication**: 10%
*   **Coding Profile**: 10% (derived from DSA rating average + GitHub bonus)
*   **Aptitude Score**: 10% (timed quiz segment average)

**Readiness Bands**:
*   `>= 80%`: **Ready for Product Companies**
*   `60% - 79%`: **Ready for Service Companies**
*   `< 60%`: **Needs Improvement**

### 2. Resume Analyzer Rules (Max 100)
*   **Section detection (30 pts)**: Detects headers for Contact, Education, Skills, Projects, Certifications, and Experience (+5 pts each).
*   **Length check (10 pts)**: Ideal word count is 350-800. Deducts 5 pts if too short or too long.
*   **Metrics check (15 pts)**: Counts numbers/percentages in proximity to action verbs (e.g. `improved by 20%`).
*   **Skill overlap (15 pts)**: Percentage match against student self-declared profile skills.
*   **Contact Validity (10 pts)**: Validates presence of email (+5) and phone (+5).
*   **ATS Red Flags (10 pts)**: Subtracts 3 pts per red flag (religion, marital status, gender/age indicators, photos).
*   **Formatting (10 pts)**: Submits full points if at least 5 bullet points are detected in descriptions.

### 3. HR Communication Heuristics (Max 100)
*   **Length (30 pts)**: 50-150 words is ideal.
*   **Filler-word frequency (20 pts)**: Subtracts 4 pts per filler word match (`um`, `basically`, `like`, `you know`, `actually`, `stuff`, `literally`).
*   **Specificity (25 pts)**: +10 pts for numbers/data; +15 pts for action words/nouns.
*   **Structure (25 pts)**: Deducts points if average sentence length is too long (run-on sentences > 20 words) or too choppy (< 8 words).

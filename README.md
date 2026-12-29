# ⚡ Skill2Earn AI

> **Learn a Skill. Prove Your Talent. Start Earning.**
> 
> An AI-powered earning platform that transforms students' and beginners' skills into real income opportunities with intelligent job matching, automated proposal drafting, pre-submission deliverable review, and PayPal Sandbox payments.

---

## 🌟 Hackathon Demonstration Guide

### 🚀 Live Demo in 60 Seconds
1. Start the server:
   ```bash
   npm start
   ```
2. Open your browser: [http://localhost:3000](http://localhost:3000)
3. Try the live features:
   - **Instant AI Assessment on Landing Page**: Enter skills like `HTML, CSS, JavaScript, Canva` and click **Analyze with AI**.
   - **1-Click Judge Demo Login**: Navigate to [http://localhost:3000/login.html](http://localhost:3000/login.html) and click **🎓 Student Demo** or **💼 Client Demo**.
   - **AI Earning Copilot**: Open [http://localhost:3000/earning-copilot.html](http://localhost:3000/earning-copilot.html) and ask career guidance questions.
   - **Marketplace & AI Proposal Assistant**: Open [http://localhost:3000/opportunities.html](http://localhost:3000/opportunities.html), view a job, and click **✨ Generate with AI**.
   - **Deliverable Review & PayPal Checkout**: Open [http://localhost:3000/project-workspace.html](http://localhost:3000/project-workspace.html), review the AI criteria checklist, and click **💳 Approve & Pay $150 with PayPal Sandbox**.
   - **Verified Skill Passport**: Visit [http://localhost:3000/skill-passport.html](http://localhost:3000/skill-passport.html) to view transparent proof-of-work, client reviews, and verified badges.

---

## 🏗️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Vanilla HTML5, CSS3 (Modern SaaS Design System), Vanilla ES6+ JavaScript, Lucide Icons, Fetch API |
| **Backend** | Node.js, Express.js REST API, Modular Controller & Service Architecture |
| **Database & Auth** | Supabase PostgreSQL + Auth with RLS migrations, plus high-reliability local JSON demo persistence |
| **Artificial Intelligence** | OpenRouter API (`meta-llama/llama-3.3-70b-instruct`) with structured prompt chains |
| **Payments** | PayPal REST API & PayPal Sandbox Checkout integration |

---

## 🧠 Core AI Agent Capabilities

1. **AI Skill Assessment Engine**: Analyzes self-reported abilities, projects, and goals; generates market demand scores, hourly earning potentials, and skill gaps.
2. **Conversational Earning Copilot**: Context-aware AI career mentor answering freelancing, upskilling, and negotiation questions.
3. **Deterministic + AI Opportunity Matching**: Computes 0–100% compatibility scores based on user skills vs. job deliverables.
4. **AI Proposal Assistant**: Drafts tailored, winning cover letters with configurable tone (Professional, Enthusiastic, Concise).
5. **AI Deliverable Advisory Review**: Evaluates completed work against client acceptance criteria with 0–100 quality scoring prior to client release.
6. **Proof-of-Skill Passport**: Shareable public profile separating self-declared skills, AI-analyzed abilities, and client-verified project outcomes.

---

## 📁 Repository Structure

```
skill2earn-ai/
├── client/                     # Pure Vanilla Frontend (No React/Angular/Vue)
│   ├── index.html              # Modern AI SaaS Landing Page
│   ├── login.html              # Login with 1-click Judge Demo buttons
│   ├── register.html           # Role selection (Student vs. Client)
│   ├── onboarding.html         # Interactive AI skill analysis flow
│   ├── student-dashboard.html  # Student earning cockpit & roadmap tracker
│   ├── client-dashboard.html   # Client job management & deliverable approvals
│   ├── opportunities.html      # Micro-job marketplace with search & filters
│   ├── job-details.html        # Job spec + AI Proposal Assistant
│   ├── earning-copilot.html    # Dedicated AI Copilot chat interface
│   ├── skill-passport.html     # Shareable verified proof-of-skill profile
│   ├── project-workspace.html  # Live contract room with AI review & PayPal pay
│   ├── css/
│   │   └── main.css            # Complete design system & glassmorphism
│   └── js/
│       ├── api.js              # Unified API client & toast notifications
│       └── auth.js             # Session management & route guards
├── server/
│   ├── config/                 # Supabase, OpenRouter & PayPal configs
│   ├── controllers/            # 10 modular REST API controllers
│   ├── middleware/             # Rate limiters & JWT authentication
│   ├── routes/                 # 10 Express API route files
│   ├── services/
│   │   ├── openrouter.service.js # Live AI integration
│   │   └── paypal.service.js     # PayPal sandbox order & capture
│   └── server.js               # Express application entrypoint
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql # 12 PostgreSQL tables, triggers, indexes
│   │   └── 002_rls_policies.sql   # Row Level Security policies
│   └── seed.sql                # Demo jobs and user profiles
├── tests/
│   └── test-runner.js          # Automated end-to-end API & AI test suite
├── .env.example
├── package.json
└── README.md
```

---

## ⚙️ Environment Variables

Create a `.env` file in the project root:

```env
# OpenRouter AI
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct
OPENROUTER_SITE_URL=http://localhost:3000
OPENROUTER_SITE_NAME=Skill2Earn AI

# PayPal Sandbox
PAYPAL_CLIENT_ID=your_paypal_sandbox_client_id
PAYPAL_CLIENT_SECRET=your_paypal_sandbox_client_secret
PAYPAL_BASE_URL=https://api-m.sandbox.paypal.com
PAYPAL_WEBHOOK_ID=your_paypal_webhook_id

# Supabase (Optional for cloud DB, fallback demo engine active by default)
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Server
PORT=3000
NODE_ENV=development
```

---

## 🧪 Running Automated Tests

Run the full suite verifying all 18 endpoints and live AI responses:

```bash
npm test
```

Expected output:
```
🧪 Skill2Earn AI — Test Suite
  ✅ GET /api/health returns 200
  ✅ POST /api/ai/assess-public returns AI analysis
  ✅ POST /api/ai/copilot responds with career advice
  ✅ POST /api/auth/demo-login returns student session
  ...
📋 Results: 18 passed, 0 failed
🎉 All tests passed!
```

---

## 📜 License
MIT License. Built for hackathon demonstration.


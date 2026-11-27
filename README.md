# BreachPing ✱

> **Privacy-First Identity Habit Reconnaissance & Flagsmith A/B Experimentation Platform**

BreachPing is a modern web application designed to evaluate user security habits, calculate credential exposure risk, and drive Two-Factor Authentication (2FA) adoption using data-driven multivariate copy experimentation powered by **Flagsmith**.

Built with **React**, **TypeScript**, **Vite**, **Framer Motion**, and **Flagsmith Cloud**, BreachPing features an editorial minimalist aesthetic, a 3D depth dock card carousel, and a live statistical metrics dashboard.

---

## ✦ Core Philosophy: Privacy by Architectural Inability

Most security platforms ask users to input passwords or emails to verify leaks. **BreachPing takes the opposite approach:**

- **Zero Passwords:** No password input fields, hash dictionaries, or credential databases exist anywhere in the codebase.
- **Zero Emails:** No emails, phone numbers, or personally identifiable information (PII) are ever requested or stored.
- **Client-Side Identity:** On first visit, a stable cryptographic identifier is generated and saved in `localStorage` as `breachping_uid` (e.g., `bp_...`). All habit scoring is computed locally.
- **Anonymous Telemetry:** Flagsmith experiment events track variant exposures and conversion clicks strictly by anonymous session UID.

---

## ✦ Key Screens & User Journey

The application operates without an external routing library, using responsive React state to provide a fluid user journey:

```
[ Landing Screen ] ──> [ 3D Depth Dock Quiz ] ──> [ Result Scorecard ] ──> [ Thank-You Receipt ]
         │                       │                         │
         └───────────────────────┴─────────────────────────┴───> [ Live Nav Modules ]
                                                                 ├── How it works
                                                                 ├── Habits
                                                                 ├── Privacy
                                                                 └── Exposure ● (Dashboard)
```

### 1. Landing Screen (Editorial Desktop Aesthetic)
- **Window Chrome Frame:** Complete with browser address bar (`• breachping.io/audit`), title bar, and system window controls (`— □ ✕`).
- **Notification Ribbon:** Highlights active status and zero-password guarantees.
- **Editorial Headline:** Features organic text wobble animations and a coral strikethrough over messy habits:
  > **Exposed ~~um,~~ messy. Guarded polished.**
- **Tactile Grid Preview (FIG. 1):** Blueprint graph-paper grid card featuring animated audio waveform pulses (`Auditing Habit Radar 00:07 •`) and realistic 3D mechanical keyboard keycaps (`Ctrl` + `Win`).
- **Username Input:** Anonymous nickname entry with a one-click `Start Audit ↗` pill button.

### 2. Quiz Screen (3D Depth Dock Carousel)
- **3D Perspective Stage:** Powered by **Framer Motion** (`perspective: 1400px`, `transformStyle: 'preserve-3d'`).
- **Receding Stack Physics:** The 3 security questions are stacked like Polaroid cards in 3D depth along the X and Z axes with subtle negative rotation (`rotateY: -12deg`).
- **Dynamic Progression:** Answering **Yes** or **No** on the foreground card transitions it out with spring physics while the next question glides forward from the background stack.
- **The 3 Habit Vectors:**
  1. `FIG. 1` — **Password Reuse:** Cross-account vulnerability when a single service leaks.
  2. `FIG. 2` — **Two-Factor Hardening:** Multi-factor authentication stopping credential stuffing.
  3. `FIG. 3` — **Breach Notifications:** Active dark web leak monitoring and fast revocation.

### 3. Result Screen (Scorecard & A/B Copy Experiment)
- **Security Scorecard:** Computes an instant habit score out of 100 with qualitative risk ratings (*Moderate Resilience*, *Action Recommended*, or *Elevated Exposure Risk*).
- **Flagsmith Experiment Card (`<AlertMessage />`):** Evaluates the `alert_message` feature flag for the identified `breachping_uid` and renders the assigned copy variant:
  - `control`: Neutral baseline advisory.
  - `risk_warning`: High-urgency breach risk advisory.
  - `action_benefit`: Statistically proven winner copy (+60.8% lift).
- **Single Conversion Button:** `Enable 2FA ↗` triggers the conversion metric.

### 4. Thank-You Screen
- Confirms 2FA activation preference.
- Summarizes the session UID and receipt status showing `twofa_started` tracked and flushed to Flagsmith.

---

## ✦ Interactive Navigation & Live Dashboard

The top navigation links provide instant access to in-depth project documentation and live data:

| Menu Item | Purpose & Details |
|---|---|
| **How it works** | Explains the 4-stage evaluation pipeline, exposure triggering, and scoring formulas. |
| **Habits** | Explains the threat models behind password reuse, 2FA hardening, and leak radar. |
| **Privacy** | Details client-side UUID generation and the zero-credentials manifesto. |
| **Exposure ●** | **Live Flagsmith Event Dashboard** displaying live Bayesian experiment results. |
| **Questions** | Jumps directly into the 3D Depth Dock quiz cards. |
| **`breachping ✱`** | Returns to the home landing screen. |

### Live Flagsmith Experiment Dashboard (`Exposure ●`)
Directly integrates data from Flagsmith Experiment **691** (`Alert Message Copy Test`):
- **Prioritized Winner Banner:** Confirms `action_benefit` as the winner with **98% probability** and **+60.8% lift** over control.
- **Bento Stat Grid:**
  - `Users Enrolled`: **1,502+** unique simulated identities.
  - `Winning Variation`: `action_benefit`.
  - `Chance to be Best`: **98%** Bayesian certainty.
  - `Lift vs Control`: **+60.8%** conversion rate increase.
- **Variant Performance Breakdown:** Visual progress meters and conversion stats comparing `action_benefit` (~13.9%), `control` (~8.6%), and `risk_warning` (~8.7%).
- **Live Sync Button:** Fetches real-time warehouse data via a local Vite proxy (`/api/experiment-results`).

---

## ✦ Flagsmith Experimentation Architecture

### Experiment Specification
- **Project:** `BreachPIng` (ID: `56556`)
- **Environment:** `Development` (Key: `9LCcziUJjteDg2MxVHTDXm`)
- **Multivariate Flag:** `alert_message` (ID: `306051`, Default: `control`)
  - Variant `risk_warning` (ID: `37373`, Key: `risk_warning`)
  - Variant `action_benefit` (ID: `37374`, Key: `action_benefit`)
- **Conversion Metric:** `twofa_started` (ID: `689`, Aggregation: `occurrence`, Direction: `up`)
- **Experiment:** `Alert Message Copy Test` (ID: `691`, Status: `running`)
- **Rollout Allocation:** 100% of identities split ~34% (`control`), 33% (`action_benefit`), and 33% (`risk_warning`).

### SDK Integration Lifecycle
1. **Client SDK:** `@flagsmith/flagsmith` (v12.6.0+) initialized with `enableEvents: true` and `preventFetch: true` (ensuring flags are never fetched prematurely at app launch).
2. **Identification:** `flagsmith.identify(userId)` is executed inside the Result screen before reading `getExperimentFlag('alert_message')`.
3. **Exposure Tracking:** Flagsmith emits `$flag_exposure` recording which variation the user was enrolled in.
4. **Conversion Tracking:** Clicking "Enable 2FA" executes:
   ```typescript
   try {
     trackTwoFaStarted(); // flagsmith.trackEvent('twofa_started')
     await flagsmith.flushEvents();
   } finally {
     setScreen('thank-you');
   }
   ```
5. **Server SDK & Simulation:** `@flagsmith/nodejs` (v9.5.0) evaluates local identities in `scripts/simulate.ts` using the server-side key (`SIMULATE_SERVER_KEY`).

---

## ✦ Design System & Typography

- **Color Palette:**
  - **Canvas Canvas:** `#eceae3` (Warm editorial stone/paper)
  - **Window Container:** `#f5f4ef` (Crisp off-white)
  - **Cards & Panels:** `#ffffff` (Pure paper)
  - **Primary Ink:** `#121212` (Solid charcoal obsidian)
  - **Muted Metadata:** `#6e6d68` / `#9c9a94`
  - **Accent Highlight:** `#ff4d2e` (Vibrant electric coral)
  - **Success Green:** `#15803d` / `#16a34a`
- **Typography:**
  - **Display:** *Plus Jakarta Sans* (Weight 400 to 800)
  - **Monospace:** *Space Mono* (Upper-cased tracking for metadata tags, figures, and keys)
- **Micro-Interactions & Text Wobbleee:**
  - Clean component hover states (`translateY(-2px)` with shadow lift).
  - Playful, jelly-like text wobble animations (`@keyframes textWobbleee`) on display words, strikethrough phrases, brand logos, and metric values.

---

## ✦ Getting Started

### Prerequisites
- **Node.js:** v18.0.0 or higher (v22 recommended)
- **npm:** v9.0.0 or higher

### Installation
```bash
# Clone or navigate to the project directory
cd /home/aravind/Project

# Install dependencies
npm install
```

### Environment Configuration
The `.env` file holds the client and server environment keys (already excluded via `.gitignore`):
```env
VITE_FLAGSMITH_KEY=9LCcziUJjteDg2MxVHTDXm
VITE_FLAGSMITH_EXPERIMENT_KEY=alert_message
SIMULATE_SERVER_KEY=ser.HiVAowLzbRL8eZmEETUEAP
```

### Development Server
```bash
npm run dev
```
Starts Vite at [http://localhost:5173](http://localhost:5173). The dev server includes built-in middleware proxying live Flagsmith API results to `/api/experiment-results`.

### Run Test Simulation
```bash
npm run simulate
```
Runs `scripts/simulate.ts` using `@flagsmith/nodejs`, simulating 1,500 identities (`sim_0001` to `sim_1500`) against the live experiment and sending buffered events to the Flagsmith warehouse.

### Production Build & Typecheck
```bash
npm run build
```
Executes `tsc -b` and builds optimized static assets to `dist/`.

---

## ✦ Project Directory Structure

```text
├── .env                              # Environment variables (Flagsmith keys)
├── .gitignore                        # Git exclusion rules
├── flagsmith.json                    # Flagsmith CLI project binding
├── index.html                        # HTML entry point with Google Fonts
├── package.json                      # Dependencies & npm scripts
├── tsconfig.json                     # Root TypeScript configuration
├── tsconfig.app.json                 # Application strict TS rules
├── tsconfig.node.json                # Vite / Node strict TS rules
├── vite.config.ts                    # Vite bundler & experiment API middleware
│
├── scripts/
│   └── simulate.ts                   # Bulk user simulation (1,500 users via @flagsmith/nodejs)
│
└── src/
    ├── main.tsx                      # React root rendering
    ├── App.tsx                       # Main application state & screen transitions
    ├── index.css                     # Global styles, editorial layout, 3D dock, wobbleee keyframes
    ├── vite-env.d.ts                 # Vite environment type declarations
    │
    ├── components/
    │   ├── AlertMessage.tsx          # Dynamic security advisory component
    │   ├── ExposureDashboard.tsx     # Live Flagsmith metrics Bento dashboard
    │   ├── HowItWorksView.tsx        # Pipeline and evaluation metrics documentation
    │   ├── HabitsView.tsx            # Threat vector breakdown view
    │   └── PrivacyView.tsx           # Zero-credentials privacy manifesto
    │
    └── lib/
        ├── flagsmith.ts              # Browser Flagsmith SDK initialization & event tracking
        └── userId.ts                 # Cryptographic anonymous session UID (localStorage)
```

---

## ✦ License & Credits

- **Author:** Aravind & BreachPing Team
- **Feature Flagging & Experimentation:** [Flagsmith Cloud](https://flagsmith.com)
- **Live Experiment Dashboard:** [Flagsmith Experiment 691](https://app.flagsmith.com/project/56556/environment/9LCcziUJjteDg2MxVHTDXm/experiments/691)
- **License:** MIT

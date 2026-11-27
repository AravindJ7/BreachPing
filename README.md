# BreachPing ✱

**A privacy-first security-habit check that runs a real A/B test with Flagsmith Experimentation.**

> **Question we test:** which security message makes people more likely to start enabling 2FA?

- 🌐 **Live demo:** https://breach-ping.vercel.app/
- 🎥 **Demo video:** _add link_
- 🏆 **Built for:** Toggle Wars, the Flagsmith Experimentation Hackathon (WeMakeDevs), **Track 01: Test Something Real**

BreachPing is a demo. It never asks for passwords, emails or any personal data, and it does not check real breaches. The "Security Score" is computed locally from three yes/no answers.

---

## The experiment

**Hypothesis:** Showing `action_benefit` instead of the neutral `control` message will increase the rate of `twofa_started` by at least 20% within 3 days.

| Variation | Message style | Traffic |
|---|---|---|
| `control` | Neutral baseline advisory | 34% |
| `risk_warning` | High-urgency, loss-aversion advisory | 33% |
| `action_benefit` | Benefit of enabling 2FA | 33% |

| Item | Value |
|---|---|
| Flag | `alert_message` (multivariate, every variation has a key) |
| Primary metric | `twofa_started` (occurrence, higher is better) |
| Success action | Clicking **Enable 2FA** on the result screen |
| Rollout | 100% of identities |
| Experiment | `Alert Message Copy Test` (Flagsmith Cloud, Development environment) |

Only the message text differs between variations. Everything else on the page is identical, so any difference in conversions is attributable to the message.

---

## Results (please read the honesty note)

At the last refresh (Nov 27, 2026): **1,505 users enrolled**, `action_benefit` leading with **> 99% win probability** and **about +42% lift** over control. Lift is an estimate that moves as data is refreshed, and its credible interval is wide.

> ⚠️ **Most of this data is simulated.** `npm run simulate` sends 1,500 fake users (`sim_0001` to `sim_1500`) with conversion rates that **I set in advance** (about 8% control, 7% risk_warning, 13% action_benefit).
> That proves the whole pipeline works (exposures, events, analysis, rollout). It does **not** prove the message changes real human behaviour.
> A small number of real visitors (IDs starting with `bp_`) are mixed in from the deployed site.

Simulated run output:

| Variation | Users | Conversions | Rate |
|---|---|---|---|
| `control` | 532 | 46 | 8.65% |
| `risk_warning` | 480 | 42 | 8.75% |
| `action_benefit` | 488 | 67 | 13.73% |

---

## How it works

1. On first visit the app creates a random anonymous ID and stores it in `localStorage` as `breachping_uid` (e.g. `bp_...`).
2. On the **Result screen**, the app calls `flagsmith.identify(userId)` and then `getExperimentFlag('alert_message')`. Flagsmith assigns a variation and records an **exposure**.
3. The matching message is shown in the `AlertMessage` component.
4. Clicking **Enable 2FA** calls `trackEvent('twofa_started')` and flushes events right away, so the conversion isn't lost when the screen changes.
5. Flagsmith joins exposures and conversions per identity and reports lift, credible interval and win probability.

Rules the code follows (the usual causes of silent failures):
- The user is **identified before** the flag is read.
- The flag is read **where the user actually sees it** (the result screen), not at app start.
- The event name matches the metric **exactly** (case-sensitive).
- Every variation has a **key**.
- Events are **flushed** after the conversion and on page unload.

```ts
try {
  trackTwoFaStarted();            // flagsmith.trackEvent('twofa_started')
  await flagsmith.flushEvents();
} finally {
  setScreen('thank-you');         // never trap the user if the flush fails
}
```

---

## User journey

```
Landing  ->  Quiz (3 questions)  ->  Result + A/B message  ->  Thank-you
                                          |
             Top nav: How it works · Habits · Privacy · Exposure (dashboard)
```

1. **Landing:** pick an anonymous nickname and start the audit.
2. **Quiz:** a 3D card stack with three habit questions (password reuse, two-factor, breach notifications).
3. **Result:** a score out of 100 with a risk rating, plus the **experiment message** and the single **Enable 2FA** button.
4. **Thank-you:** confirms the conversion was tracked and flushed.
5. **Exposure dashboard:** a view of the experiment results (win probability, lift, enrolled users, per-variation conversion).

---

## Privacy by design

- **No passwords, no emails, no PII** are requested or stored anywhere in the code.
- Scoring happens **locally in the browser**.
- Flagsmith only receives the anonymous ID, the variation shown and the `twofa_started` event.

---

## Tech stack

React · TypeScript · Vite · Framer Motion · `@flagsmith/flagsmith` (browser) · `@flagsmith/nodejs` (simulation script) · Flagsmith Cloud · Vercel

---

## Run it locally

**Prerequisites:** Node.js 18+ and npm.

```bash
git clone https://github.com/AravindJ7/BreachPing.git
cd BreachPing
npm install
```

Create a `.env` file (it is git-ignored, never commit it):

```env
VITE_FLAGSMITH_KEY=your_client_side_environment_key
VITE_FLAGSMITH_EXPERIMENT_KEY=alert_message
# Only needed for the simulation script and the local dashboard proxy:
SIMULATE_SERVER_KEY=your_server_side_environment_key
```

```bash
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run simulate   # send 1,500 simulated users to the live experiment
```

> 🔒 The **client-side** key is designed to be public. The **server-side** key and any admin API key must **never** be committed or placed in a `VITE_` variable, because those are bundled into the browser code.

---

## Setting up the same experiment yourself

1. Create a Flagsmith Cloud project and enable the **Warehouse** (Environment Settings, then Warehouse). The first event can take up to a few hours to process.
2. Create a multivariate flag `alert_message` with variations `risk_warning` and `action_benefit` (each with a key). `control` is the flag's default value.
3. Create the metric `twofa_started` (occurrence, higher is better).
4. Create the experiment with a 34/33/33 split and start it.
5. Run the app, click through to **Enable 2FA**, and refresh the experiment results.

Flagsmith docs: https://docs.flagsmith.com/experimentation

---

## Project structure

```text
├── index.html
├── package.json
├── vite.config.ts            # Vite config (+ dev-only results proxy)
├── flagsmith.json            # Flagsmith CLI project binding
├── scripts/
│   └── simulate.ts           # Simulates 1,500 users via @flagsmith/nodejs
└── src/
    ├── main.tsx
    ├── App.tsx               # Screen state and transitions, conversion handler
    ├── index.css
    ├── components/
    │   ├── AlertMessage.tsx      # Renders the assigned message variation
    │   ├── ExposureDashboard.tsx # Experiment results view
    │   ├── HowItWorksView.tsx
    │   ├── HabitsView.tsx
    │   └── PrivacyView.tsx
    └── lib/
        ├── flagsmith.ts      # Browser SDK init, variation copy, event tracking
        └── userId.ts         # Anonymous ID in localStorage
```

---

## Limitations and next steps

- Results are dominated by simulated traffic, so a real-world test needs real visitors and a longer run.
- The **Live Sync** results proxy runs in the local dev server only. The deployed site shows a snapshot of the results.
- Conversion here means _starting_ 2FA, not completing it. A follow-up experiment could measure completed setup.
- The `action_benefit` copy contains a strong statistic used as **test copy**, not a verified claim.

---

## License and credits

- **Author:** Aravind
- **Experimentation platform:** [Flagsmith](https://flagsmith.com)
- **License:** MIT
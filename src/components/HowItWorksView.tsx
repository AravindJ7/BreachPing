import React from 'react';
import { motion } from 'framer-motion';

export const HowItWorksView: React.FC<{ onStartQuiz: () => void }> = ({ onStartQuiz }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.25 }}
      className="info-view-container"
    >
      <div className="hero-meta-row">
        <span className="meta-badge-left">
          <span className="coral-asterisk">✱</span> ARCHITECTURE & EVALUATION PIPELINE
        </span>
        <span className="meta-badge-right">CORE SPECIFICATION 2.0</span>
      </div>

      <h1 className="hero-display-headline hero-display-headline-sm">
        How Evaluation Metrics Work<span className="coral-period">.</span>
      </h1>
      <p className="hero-description">
        BreachPing pairs anonymous client-side habit audits with serverless experiment telemetry.
        Here is how our identity resolution, habit scoring, and conversion metrics operate under the hood.
      </p>

      {/* Bento Grid layout inspired by Image 3 */}
      <div className="bento-grid-cards">
        <motion.div whileHover={{ y: -4 }} className="bento-feature-card">
          <div className="bento-feature-num">01</div>
          <h3 className="bento-feature-title">Stable Anonymous Identity</h3>
          <p className="bento-feature-desc">
            On first load, <code>src/lib/userId.ts</code> generates a cryptographic random session ID stored in
            <code>localStorage</code> under <code>breachping_uid</code>. No emails or passwords ever exist in the session.
          </p>
          <div className="bento-feature-tag">LOCAL_STORAGE // breachping_uid</div>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="bento-feature-card">
          <div className="bento-feature-num">02</div>
          <h3 className="bento-feature-title">Exposure Event Trigger</h3>
          <p className="bento-feature-desc">
            To prevent early bias, flags are <strong>not</strong> fetched at app start. Upon entering the Result screen,
            the user is identified in Flagsmith and <code>getExperimentFlag('alert_message')</code> fires a
            <code>$flag_exposure</code> event tied to their UID.
          </p>
          <div className="bento-feature-tag">EVENT // $flag_exposure</div>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="bento-feature-card">
          <div className="bento-feature-num">03</div>
          <h3 className="bento-feature-title">Conversion Tracking: twofa_started</h3>
          <p className="bento-feature-desc">
            When the user clicks "Enable 2FA", <code>flagsmith.trackEvent('twofa_started')</code> is dispatched and
            flushed immediately. Flagsmith reconciles exposures and conversions per identity in the warehouse.
          </p>
          <div className="bento-feature-tag">METRIC // twofa_started (occurrence)</div>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="bento-feature-card bento-card-coral-glow">
          <div className="bento-feature-num">04</div>
          <h3 className="bento-feature-title">Bayesian Winner Inference</h3>
          <p className="bento-feature-desc">
            With 1,502 simulated users, Flagsmith evaluates conversion lift (+60.8%) and winner probability (98.2%).
            The <code>action_benefit</code> copy proved statistically superior over baseline control.
          </p>
          <div className="bento-feature-tag tag-coral">INFERENCE // 98% CHANCE TO WIN</div>
        </motion.div>
      </div>

      {/* Habit Score Formula Panel */}
      <div className="diagram-grid-card" style={{ marginTop: '2rem' }}>
        <div className="grid-card-label">FIG. METRIC FORMULA — HABIT RESILIENCE SCORE</div>
        <div className="formula-explanation">
          <div className="formula-box">
            <code>Security Score = Base(40) + Q1_NoReuse(+25) + Q2_Has2FA(+25) + Q3_ChecksBreaches(+25) - Penalties</code>
          </div>
          <p className="formula-note">
            Scores range between 20 (high exposure risk) and 95 (hardened baseline). The score is calculated locally and
            never transmitted outside your device.
          </p>
        </div>
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
        <button type="button" className="pill-btn pill-btn-dark pill-btn-lg" onClick={onStartQuiz}>
          Launch Security Audit ↗
        </button>
      </div>
    </motion.div>
  );
};

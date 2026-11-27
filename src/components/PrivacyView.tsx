import React from 'react';
import { motion } from 'framer-motion';

export const PrivacyView: React.FC<{ onStartQuiz: () => void }> = ({ onStartQuiz }) => {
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
          <span className="coral-asterisk">✱</span> PRIVACY POSTURE & ZERO CREDENTIALS
        </span>
        <span className="meta-badge-right">PRIVACY-FIRST DESIGN</span>
      </div>

      <h1 className="hero-display-headline hero-display-headline-sm">
        Privacy by Architectural Inability<span className="coral-period">.</span>
      </h1>
      <p className="hero-description">
        BreachPing cannot leak your passwords because we deliberately built the application so it can never collect them.
      </p>

      <div className="bento-grid-cards">
        <motion.div whileHover={{ y: -4 }} className="bento-feature-card">
          <div className="bento-feature-num">NO PASSWORDS</div>
          <h3 className="bento-feature-title">Zero Password Inputs</h3>
          <p className="bento-feature-desc">
            There are no password fields, hash lookups, or credential storage anywhere in the codebase.
            We evaluate habit patterns, not secret keys.
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="bento-feature-card">
          <div className="bento-feature-num">NO EMAILS</div>
          <h3 className="bento-feature-title">Zero Email Gathering</h3>
          <p className="bento-feature-desc">
            You are only asked to pick an arbitrary username or nickname. No contact details, marketing trackers,
            or spam profiles are ever constructed.
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="bento-feature-card">
          <div className="bento-feature-num">EPHEMERAL UID</div>
          <h3 className="bento-feature-title">Random Device Identifier</h3>
          <p className="bento-feature-desc">
            Your session is keyed by a locally generated UUID (<code>bp_...</code>). It never links to your real-world identity.
            You can clear your local storage at any time to erase it.
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="bento-feature-card">
          <div className="bento-feature-num">ANONYMOUS EXPERIMENTATION</div>
          <h3 className="bento-feature-title">Private Telemetry Only</h3>
          <p className="bento-feature-desc">
            Flagsmith telemetry only tracks whether an anonymous UID viewed a copy variant and clicked "Enable 2FA".
            Zero PII (Personally Identifiable Information) is transmitted.
          </p>
        </motion.div>
      </div>

      <div style={{ marginTop: '2.5rem' }}>
        <button type="button" className="pill-btn pill-btn-dark pill-btn-lg" onClick={onStartQuiz}>
          Start Audit Privately ↗
        </button>
      </div>
    </motion.div>
  );
};

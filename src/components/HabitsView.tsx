import React from 'react';
import { motion } from 'framer-motion';

export const HabitsView: React.FC<{ onStartQuiz: () => void }> = ({ onStartQuiz }) => {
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
          <span className="coral-asterisk">✱</span> SECURITY HABIT VECTORS
        </span>
        <span className="meta-badge-right">IDENTITY EXPOSURE RADAR</span>
      </div>

      <h1 className="hero-display-headline hero-display-headline-sm">
        The 3 Habits That Determine Account Takeovers<span className="coral-period">.</span>
      </h1>
      <p className="hero-description">
        Over 80% of data breaches involve stolen or reused credentials. Our questionnaire specifically inspects
        the three pivotal habits that stop automated credential-stuffing attacks.
      </p>

      <div className="bento-grid-cards">
        <motion.div whileHover={{ y: -4 }} className="bento-feature-card">
          <div className="bento-feature-num">VECTOR 01</div>
          <h3 className="bento-feature-title">Password Reuse Discipline</h3>
          <p className="bento-feature-desc">
            When a minor service is compromised, attackers feed the leaked combinations into bots targeting email,
            banking, and social platforms. Reusing passwords turns a single breach into total account takeover.
          </p>
          <div className="bento-feature-tag">DEFENSE: Unique salted passwords / password manager</div>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="bento-feature-card">
          <div className="bento-feature-num">VECTOR 02</div>
          <h3 className="bento-feature-title">Two-Factor Authentication (2FA)</h3>
          <p className="bento-feature-desc">
            Hardware FIDO2 keys (YubiKey) or TOTP authenticator apps make leaked passwords useless to attackers.
            Google and Microsoft report 2FA stops over 99.9% of automated account takeover attempts.
          </p>
          <div className="bento-feature-tag">DEFENSE: Hardware keys & app-based TOTP</div>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="bento-feature-card">
          <div className="bento-feature-num">VECTOR 03</div>
          <h3 className="bento-feature-title">Proactive Breach Radar Monitoring</h3>
          <p className="bento-feature-desc">
            Breach monitoring services notify you within hours of credentials circulating on dark web dumps.
            Fast action allows you to invalidate compromised sessions before malicious actors strike.
          </p>
          <div className="bento-feature-tag">DEFENSE: HaveIBeenPwned & automated leak alerts</div>
        </motion.div>
      </div>

      <div style={{ marginTop: '2.5rem' }}>
        <button type="button" className="pill-btn pill-btn-dark pill-btn-lg" onClick={onStartQuiz}>
          Test Your Security Habits Now ↗
        </button>
      </div>
    </motion.div>
  );
};

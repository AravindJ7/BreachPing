import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getOrCreateUserId } from './lib/userId';
import { AlertMessage } from './components/AlertMessage';
import { ExposureDashboard } from './components/ExposureDashboard';
import { HowItWorksView } from './components/HowItWorksView';
import { HabitsView } from './components/HabitsView';
import { PrivacyView } from './components/PrivacyView';
import {
  identifyAndFetchExperimentFlag,
  trackTwoFaStarted,
  flagsmith,
  DEFAULT_NEUTRAL_MESSAGE,
  DEFAULT_VARIATION_KEY,
} from './lib/flagsmith';

type Screen =
  | 'landing'
  | 'quiz'
  | 'result'
  | 'thank-you'
  | 'how-it-works'
  | 'habits'
  | 'privacy'
  | 'exposure';

interface Question {
  id: number;
  figNum: string;
  tag: string;
  question: string;
  detail: string;
  positiveAnswerIsYes: boolean;
  pillNote: string;
}

const QUIZ_QUESTIONS: Question[] = [
  {
    id: 1,
    figNum: 'FIG. 1',
    tag: 'PASSWORD REUSE & EXPOSURE',
    question: 'Do you reuse passwords across multiple websites or apps?',
    detail:
      'Reusing credentials exposes all linked accounts when a single service leaks. One breach instantly compromises your entire digital identity.',
    positiveAnswerIsYes: false,
    pillNote: 'SHARED RISK • NO DICTIONARY DEFENSE',
  },
  {
    id: 2,
    figNum: 'FIG. 2',
    tag: 'TWO-FACTOR HARDENING',
    question: 'Do you have Two-Factor Authentication (2FA) enabled on your primary accounts?',
    detail:
      'Hardware security keys or authenticator apps block over 99.9% of automated credential stuffing and phishing attacks even after leaks.',
    positiveAnswerIsYes: true,
    pillNote: 'MULTI-FACTOR SHIELD • HARDENED DEFENSE',
  },
  {
    id: 3,
    figNum: 'FIG. 3',
    tag: 'BREACH RADAR NOTIFICATIONS',
    question: 'Do you routinely check breach alerts or dark web leak monitoring notices?',
    detail:
      'Proactive exposure detection lets you revoke leaked credentials before malicious actors weaponize them in account takeover campaigns.',
    positiveAnswerIsYes: true,
    pillNote: 'LEAK DETECTED 00:07 • EARLY MITIGATION',
  },
];

export const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('landing');
  const [username, setUsername] = useState<string>('');
  const [usernameError, setUsernameError] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});

  // Experiment state: loaded only when entering the Result screen
  const [alertMessage, setAlertMessage] = useState<string>(DEFAULT_NEUTRAL_MESSAGE);
  const [activeVariationKey, setActiveVariationKey] = useState<string>(DEFAULT_VARIATION_KEY);
  const [isLoadingExperiment, setIsLoadingExperiment] = useState<boolean>(false);

  useEffect(() => {
    const id = getOrCreateUserId();
    setUserId(id);
  }, []);

  // Fetch experiment flag ONLY inside Result screen, after identifying user with breachping_uid
  useEffect(() => {
    if (screen !== 'result') return;

    let isMounted = true;
    setIsLoadingExperiment(true);

    const storedUid = getOrCreateUserId();

    identifyAndFetchExperimentFlag(storedUid)
      .then(({ message, variationKey }) => {
        if (!isMounted) return;
        setAlertMessage(message);
        setActiveVariationKey(variationKey);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoadingExperiment(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [screen]);

  const handleStart = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = username.trim() || 'anon_recon';
    setUsername(trimmed);
    setUsernameError('');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setScreen('quiz');
  };

  const handleAnswer = (answer: boolean) => {
    const updatedAnswers = {
      ...answers,
      [QUIZ_QUESTIONS[currentQuestionIndex].id]: answer,
    };
    setAnswers(updatedAnswers);

    if (currentQuestionIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setScreen('result');
    }
  };

  const calculateScore = (): number => {
    let baseScore = 40;
    QUIZ_QUESTIONS.forEach((q) => {
      const userChoice = answers[q.id];
      if (userChoice !== undefined) {
        if (q.positiveAnswerIsYes) {
          if (userChoice === true) baseScore += 25;
        } else {
          if (userChoice === false) baseScore += 25;
          else baseScore -= 10;
        }
      }
    });
    return Math.max(20, Math.min(95, baseScore));
  };

  const handleEnable2FA = async () => {
    try {
      trackTwoFaStarted();
      await flagsmith.flushEvents();
    } catch (err: unknown) {
      console.error('[Flagsmith] Failed to track or flush events:', err);
    } finally {
      setScreen('thank-you');
    }
  };

  const handleReset = () => {
    setUsername('');
    setUsernameError('');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setAlertMessage(DEFAULT_NEUTRAL_MESSAGE);
    setActiveVariationKey(DEFAULT_VARIATION_KEY);
    setScreen('landing');
  };

  const currentScore = calculateScore();

  return (
    <div className="canvas-wrapper">
      {/* Outer Meta Header */}
      <div className="outer-meta-bar">
        <span className="outer-meta-left">BREACHPING — RECONNAISSANCE & POSTURE</span>
        <span className="outer-meta-right">
          {screen === 'landing' && '01 / 04 // OVERVIEW'}
          {screen === 'quiz' && `02 / 04 // QUESTION ${currentQuestionIndex + 1}`}
          {screen === 'result' && '03 / 04 // SCORECARD'}
          {screen === 'thank-you' && '04 / 04 // FORTIFIED'}
          {screen === 'how-it-works' && 'DOCS // METRICS'}
          {screen === 'habits' && 'VECTORS // HABITS'}
          {screen === 'privacy' && 'ZERO // PRIVACY'}
          {screen === 'exposure' && 'LIVE // FLAGSMITH'}
        </span>
      </div>

      {/* Main Desktop / Window Chrome Container */}
      <div className="window-frame">
        {/* Window Chrome Header Bar */}
        <div className="window-chrome-bar">
          <div className="window-title-left">
            BreachPing — Free anonymous breach posture check
          </div>
          <div className="window-address-pill">
            <span className="address-dot">•</span> breachping.io/
            {screen === 'landing'
              ? 'audit'
              : screen === 'quiz'
              ? 'quiz'
              : screen === 'result'
              ? 'scorecard'
              : screen === 'thank-you'
              ? 'thank-you'
              : screen}
          </div>
          <div className="window-controls">
            <span className="control-btn">—</span>
            <span className="control-btn">□</span>
            <span className="control-btn">✕</span>
          </div>
        </div>

        {/* Top Dark Banner */}
        <div
          className="dark-alert-ribbon"
          onClick={() => setScreen('exposure')}
          title="Click to view Live Flagsmith Experiment Dashboard"
          style={{ cursor: 'pointer' }}
        >
          <span className="ribbon-dot">•</span>
          <span className="ribbon-text">
            Live Experiment Active: <strong>action_benefit</strong> winning by +60.8% (98% probability) — Click for Live Dashboard ↗
          </span>
        </div>

        {/* Navigation Bar inside Window */}
        <header className="window-nav">
          <div className="nav-brand" onClick={handleReset} role="button" tabIndex={0}>
            <span className="brand-text">breachping</span>
            <span className="brand-asterisk">✱</span>
          </div>
          <nav className="nav-links">
            <button
              type="button"
              className={`nav-link-btn ${screen === 'how-it-works' ? 'nav-link-active' : ''}`}
              onClick={() => setScreen('how-it-works')}
            >
              How it works
            </button>
            <button
              type="button"
              className={`nav-link-btn ${screen === 'habits' ? 'nav-link-active' : ''}`}
              onClick={() => setScreen('habits')}
            >
              Habits
            </button>
            <button
              type="button"
              className={`nav-link-btn ${screen === 'privacy' ? 'nav-link-active' : ''}`}
              onClick={() => setScreen('privacy')}
            >
              Privacy
            </button>
            <button
              type="button"
              className={`nav-link-btn nav-link-exposure ${screen === 'exposure' ? 'nav-link-active' : ''}`}
              onClick={() => setScreen('exposure')}
            >
              Exposure <span className="nav-live-dot">●</span>
            </button>
            <button
              type="button"
              className={`nav-link-btn ${screen === 'quiz' ? 'nav-link-active' : ''}`}
              onClick={() => handleStart()}
            >
              Questions
            </button>
          </nav>
          <div className="nav-actions">
            {userId && (
              <span className="nav-uid-badge" title={`Session UID: ${userId}`}>
                UID: {userId.substring(0, 10)}…
              </span>
            )}
            <button
              type="button"
              className="pill-btn pill-btn-dark pill-btn-sm"
              onClick={() => {
                if (screen === 'landing') {
                  handleStart();
                } else {
                  handleReset();
                }
              }}
            >
              {screen === 'landing' ? 'Start Audit' : 'Home'}
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="window-body">
          <AnimatePresence mode="wait">
            {/* SCREEN 1: LANDING */}
            {screen === 'landing' && (
              <motion.div
                key="landing"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="hero-section"
              >
                {/* Micro Subheading */}
                <div className="hero-meta-row">
                  <span className="meta-badge-left">
                    <span className="coral-asterisk">✱</span> ANONYMOUS BREACH RADAR
                  </span>
                  <span className="meta-badge-right">
                    FREE • OPEN SOURCE • NO CREDENTIALS
                  </span>
                </div>

                {/* Big Editorial Headline */}
                <h1 className="hero-display-headline">
                  <span>Exposed </span>
                  <span className="strikethrough-wrapper">
                    <span className="struck-word">um,</span>
                    <svg className="coral-strike" viewBox="0 0 100 24" preserveAspectRatio="none">
                      <path d="M 2 12 Q 50 3 98 11" stroke="#ff4d2e" strokeWidth="5.5" strokeLinecap="round" fill="none" />
                    </svg>
                  </span>
                  <span> messy.</span>
                  <br />
                  <span>Guarded polished</span>
                  <span className="coral-period">.</span>
                </h1>

                {/* Subtext and Input CTA Row */}
                <div className="hero-cta-grid">
                  <div className="hero-subtext-col">
                    <p className="hero-description">
                      Pick a username and audit your security habits. BreachPing evaluates
                      credential exposure patterns on your device with zero passwords or emails required.
                    </p>
                    <div className="platform-tag">
                      MOBILE & DESKTOP • ANONYMOUS SESSION
                    </div>
                  </div>

                  <div className="hero-form-col">
                    <form onSubmit={handleStart} className="hero-input-form" noValidate>
                      <div className="input-group-pill">
                        <input
                          id="username-input"
                          type="text"
                          autoComplete="off"
                          spellCheck="false"
                          className={`pill-text-input ${usernameError ? 'pill-input-error' : ''}`}
                          placeholder="Pick a username"
                          value={username}
                          onChange={(e) => {
                            setUsername(e.target.value);
                            if (usernameError) setUsernameError('');
                          }}
                        />
                        <button type="submit" className="pill-btn pill-btn-dark pill-btn-cta">
                          Start Audit ↗
                        </button>
                      </div>
                      {usernameError && <p className="form-error-inline">{usernameError}</p>}
                    </form>
                  </div>
                </div>

                {/* FIG. 1 Tactile Grid Preview Card */}
                <div className="diagram-grid-card">
                  <div className="grid-card-label">FIG. 1 — AUDIT, SCORE, FORTIFY</div>
                  <div className="grid-card-body">
                    <div className="diagram-left-col">
                      <div className="listening-pill">
                        <span className="record-red-dot"></span>
                        <div className="waveform-bars" aria-hidden="true">
                          <span className="wave-bar b1"></span>
                          <span className="wave-bar b2"></span>
                          <span className="wave-bar b3"></span>
                          <span className="wave-bar b4"></span>
                          <span className="wave-bar b5"></span>
                        </div>
                        <span className="listening-text">Auditing Habit Radar 00:07</span>
                        <span className="listening-dot-end">•</span>
                      </div>

                      <div className="keycaps-row">
                        <div className="keycap">
                          <span className="keycap-label">Ctrl</span>
                        </div>
                        <span className="keycaps-plus">+</span>
                        <div className="keycap">
                          <span className="keycap-label">Win</span>
                        </div>
                      </div>
                    </div>

                    <div className="diagram-right-col">
                      <div className="mini-note-window">
                        <div className="mini-window-bar">
                          <span className="mini-window-title">Re: Security Posture</span>
                          <span className="mini-window-actions">— □ ✕</span>
                        </div>
                        <div className="mini-window-content">
                          <p className="red-messy-text">
                            um, password reuse across 4 sites.. make that 7. single breach exposure?
                          </p>
                          <div className="cleaned-indicator">
                            ↓ FORTIFIED LOCALLY ON THIS PC
                          </div>
                          <p className="clean-bold-text">
                            Two-Factor Enabled.
                            <br />
                            Credentials Isolated.
                          </p>
                          <div className="mini-pill-tags">
                            <span className="mini-tag">✱ ZERO PASSWORDS</span>
                            <span className="mini-tag">100% PRIVATE</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SCREEN 2: QUIZ — 3D DEPTH DOCK WITH FRAMER MOTION */}
            {screen === 'quiz' && (
              <motion.div
                key="quiz"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="quiz-depth-dock-screen"
              >
                <div className="quiz-dock-meta">
                  <div className="dock-meta-left">
                    <span className="coral-asterisk">✱</span> DEPTH STACK AUDIT
                    <span className="dock-target-name">Target: @{username || 'anon_recon'}</span>
                  </div>
                  <div className="dock-meta-right">
                    Question {currentQuestionIndex + 1} of {QUIZ_QUESTIONS.length}
                  </div>
                </div>

                {/* 3D Depth Stack Viewport */}
                <div className="depth-dock-viewport">
                  <div className="depth-dock-stage">
                    {QUIZ_QUESTIONS.map((q, idx) => {
                      const offset = idx - currentQuestionIndex;
                      const isPast = offset < 0;
                      const isCurrent = offset === 0;

                      if (isPast) return null;

                      const zIndex = 10 - offset;
                      const xOffset = offset * 140;
                      const zOffset = -offset * 120;
                      const scale = Math.max(0.72, 1 - offset * 0.12);
                      const rotateY = -offset * 12;
                      const opacity = Math.max(0.35, 1 - offset * 0.25);

                      return (
                        <motion.div
                          key={q.id}
                          className={`dock-card ${isCurrent ? 'dock-card-active' : 'dock-card-receding'}`}
                          initial={{ opacity: 0, scale: 0.8, x: xOffset + 60 }}
                          animate={{
                            opacity,
                            scale,
                            x: xOffset,
                            z: zOffset,
                            rotateY,
                            zIndex,
                          }}
                          transition={{
                            type: 'spring',
                            stiffness: 260,
                            damping: 24,
                          }}
                          style={{
                            transformStyle: 'preserve-3d',
                            position: 'absolute',
                          }}
                        >
                          <div className="dock-card-top-view">
                            <div className="dock-card-grid-bg">
                              <span className="dock-card-fig">{q.figNum} — {q.tag}</span>
                              <div className="dock-card-graphic">
                                <div className="graphic-badge">
                                  <span className="record-red-dot"></span>
                                  <span>{q.pillNote}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="dock-card-content">
                            <h2 className="dock-card-question">{q.question}</h2>
                            <p className="dock-card-detail">{q.detail}</p>

                            {isCurrent && (
                              <div className="dock-card-actions">
                                <button
                                  type="button"
                                  className="dock-action-btn dock-btn-yes"
                                  onClick={() => handleAnswer(true)}
                                >
                                  <span className="dock-btn-symbol">✓</span> Yes
                                </button>
                                <button
                                  type="button"
                                  className="dock-action-btn dock-btn-no"
                                  onClick={() => handleAnswer(false)}
                                >
                                  <span className="dock-btn-symbol">✕</span> No
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="dock-card-footer">
                            <span className="dock-footer-label">
                              0{q.id} // {q.tag}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                <div className="dock-stepper">
                  {QUIZ_QUESTIONS.map((q, idx) => (
                    <div
                      key={q.id}
                      className={`dock-step-pill ${
                        idx === currentQuestionIndex
                          ? 'step-active'
                          : idx < currentQuestionIndex
                          ? 'step-done'
                          : 'step-pending'
                      }`}
                    >
                      0{q.id} {q.figNum}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* SCREEN 3: RESULT */}
            {screen === 'result' && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="result-editorial-screen"
              >
                <div className="hero-meta-row">
                  <span className="meta-badge-left">
                    <span className="coral-asterisk">✱</span> AUDIT EVALUATION COMPLETE
                  </span>
                  {activeVariationKey && (
                    <span className="variant-tag-pill">
                      EXPERIMENT VARIANT: {activeVariationKey.toUpperCase()}
                    </span>
                  )}
                </div>

                <h1 className="hero-display-headline hero-display-headline-sm">
                  <span>Scorecard </span>
                  <span className="coral-period">.</span>
                </h1>
                <p className="result-subheading">
                  Security posture evaluated for <strong>@{username || 'anon_recon'}</strong>.
                </p>

                <div className="result-score-panel">
                  <div className="score-main-display">
                    <div className="score-big-number">{currentScore}</div>
                    <div className="score-denom-label">/ 100 POINTS</div>
                  </div>

                  <div className="score-verdict">
                    <div className="verdict-status-title">
                      {currentScore >= 75
                        ? 'MODERATE RESILIENCE'
                        : currentScore >= 50
                        ? 'ACTION RECOMMENDED'
                        : 'ELEVATED EXPOSURE RISK'}
                    </div>
                    <p className="verdict-status-desc">
                      {currentScore >= 75
                        ? 'Solid baseline security habits. Two-factor hardening will further seal remaining credential exposure vectors.'
                        : currentScore >= 50
                        ? 'Identified exposure vulnerabilities in your workflow. Multi-factor protection is strongly recommended.'
                        : 'Multiple credential exposure habits detected. Immediate 2FA activation required to prevent account takeovers.'}
                    </p>
                  </div>
                </div>

                <div className={`alert-message-wrap ${isLoadingExperiment ? 'loading-fade' : ''}`}>
                  <AlertMessage message={alertMessage} />
                </div>

                <div className="result-cta-row">
                  <button
                    type="button"
                    className="pill-btn pill-btn-dark pill-btn-lg pill-btn-block"
                    onClick={handleEnable2FA}
                  >
                    Enable 2FA ↗
                  </button>
                  <button
                    type="button"
                    className="pill-btn pill-btn-outline"
                    onClick={handleReset}
                  >
                    Start Over
                  </button>
                </div>
              </motion.div>
            )}

            {/* SCREEN 4: THANK YOU */}
            {screen === 'thank-you' && (
              <motion.div
                key="thank-you"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="thank-you-editorial-screen"
              >
                <div className="hero-meta-row">
                  <span className="meta-badge-left">
                    <span className="coral-asterisk">✱</span> TWO-FACTOR DEFENSE REGISTERED
                  </span>
                  <span className="meta-badge-right">
                    CONVERSION EVENT TRACKED
                  </span>
                </div>

                <div className="thank-you-card-box">
                  <div className="thank-you-icon-check">✓</div>
                  <h1 className="thank-you-title">
                    Thank You<span className="coral-period">.</span>
                  </h1>
                  <p className="thank-you-desc">
                    Two-Factor Authentication protocol preference confirmed for <strong>@{username || 'anon_recon'}</strong>.
                  </p>

                  <div className="audit-receipt-list">
                    <div className="receipt-row">
                      <span className="receipt-label">Session User ID</span>
                      <span className="receipt-val mono">{userId}</span>
                    </div>
                    <div className="receipt-row">
                      <span className="receipt-label">Conversion Metric</span>
                      <span className="receipt-val status-green">twofa_started (flushed)</span>
                    </div>
                    <div className="receipt-row">
                      <span className="receipt-label">Experiment Variation</span>
                      <span className="receipt-val mono">{activeVariationKey}</span>
                    </div>
                  </div>

                  <p className="thank-you-fine-print">
                    Multi-factor authentication prevents up to 99.9% of credential-stuffing and unauthorized account takeovers.
                  </p>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button
                      type="button"
                      className="pill-btn pill-btn-dark pill-btn-lg"
                      onClick={handleReset}
                    >
                      Start New Check ↗
                    </button>
                    <button
                      type="button"
                      className="pill-btn pill-btn-outline pill-btn-lg"
                      onClick={() => setScreen('exposure')}
                    >
                      View Live Metrics ↗
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SCREEN: HOW IT WORKS */}
            {screen === 'how-it-works' && (
              <HowItWorksView key="how-it-works" onStartQuiz={() => handleStart()} />
            )}

            {/* SCREEN: HABITS */}
            {screen === 'habits' && (
              <HabitsView key="habits" onStartQuiz={() => handleStart()} />
            )}

            {/* SCREEN: PRIVACY */}
            {screen === 'privacy' && (
              <PrivacyView key="privacy" onStartQuiz={() => handleStart()} />
            )}

            {/* SCREEN: EXPOSURE (LIVE FLAGSMITH DASHBOARD) */}
            {screen === 'exposure' && (
              <ExposureDashboard key="exposure" />
            )}
          </AnimatePresence>
        </main>

        {/* Window Chrome Bottom Status Bar */}
        <footer className="window-footer-bar">
          <span className="footer-bar-left">
            WINDOWS 10 & 11 • MACOS • LINUX • PRIVACY PRESERVED
          </span>
          <span className="footer-bar-right">
            BREACHPING CORE 2.0 // ZERO TELEMETRY
          </span>
        </footer>
      </div>
    </div>
  );
};

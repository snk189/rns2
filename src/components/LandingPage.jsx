import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChevronDownIcon,
  GradCapIcon,
  SparkleBrandIcon,
} from './Icons';
import { CAMPUS_SLIDES, LANDING_COPY } from '../data/portalData';

export default function LandingPage({
  language,
  onChangeLanguage,
  onSignIn,
  onOpenPrivacy,
  signedOutBanner,
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [langOpen, setLangOpen] = useState(false);
  const [showSignInForm, setShowSignInForm] = useState(false);
  const [identifier, setIdentifier] = useState('maya.chen@northstar.edu');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const langRef = useRef(null);

  const slide = CAMPUS_SLIDES[slideIndex];
  const copy = LANDING_COPY[language] || LANDING_COPY.EN;

  useEffect(() => {
    function handleOutside(e) {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setLangOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  function handleNextSlide() {
    setSlideIndex((prev) => (prev + 1) % CAMPUS_SLIDES.length);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmedId = identifier.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedId);
    const isValidStudentId = /^NS-\d{4,}$/i.test(trimmedId);
    if (!isValidEmail && !isValidStudentId) {
      setError('Enter a valid university email (e.g., maya.chen@northstar.edu) or Student ID (e.g., NS-20481).');
      return;
    }
    if (!password || password.length < 4) {
      setError('Please enter your password (at least 4 characters), or use the demo account.');
      return;
    }
    setError('');
    onSignIn(trimmedId);
  }

  function handleDemoLogin() {
    setIdentifier('maya.chen@northstar.edu');
    setPassword('northstar2025');
    setError('');
    onSignIn('maya.chen@northstar.edu');
  }

  return (
    <div className="login-shell">
      <section className="login-showcase" aria-label="Northstar University Showcase">
        <header className="showcase-top">
          <div className="brand-lockup">
            <span className="brand-mark">
              <SparkleBrandIcon size={16} />
            </span>
            <span className="brand-wordmark">northstar.</span>
          </div>
          <span className="showcase-tag">UNBOXED · WEB CHALLENGE</span>
        </header>

        <div className="showcase-copy">
          <div className="showcase-kicker">
            <span className="live-dot" aria-hidden="true" />
            <span>{copy.kicker}</span>
          </div>
          <h1 className="showcase-title">
            {copy.headlineStart}
            <em>{copy.headlineEm}</em>
          </h1>
          <p className="showcase-sub">{copy.sub}</p>
        </div>

        <button
          type="button"
          className="campus-art"
          style={{ background: slide.sky }}
          onClick={handleNextSlide}
          aria-label={`Campus showcase slide ${slide.index}: ${slide.title}. Click to view next campus location.`}
        >
          <span
            className="art-sun"
            style={{ right: slide.sunRight, top: slide.sunTop }}
            aria-hidden="true"
          />
          <span className="building-back" aria-hidden="true">
            <span className="win-row">
              <i />
              <i />
            </span>
          </span>
          <span className="building-main" aria-hidden="true">
            <span className="building-roof" />
            <span className="arch-row">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          </span>
          <span className="building-side" aria-hidden="true">
            <span className="win-row three">
              <i />
              <i />
              <i />
            </span>
          </span>
          <span
            className="art-ground"
            style={{ background: slide.ground }}
            aria-hidden="true"
          />
          <span className="art-caption">
            <span className="art-index">{slide.index}</span>
            <span className="art-name">{slide.title}</span>
            <span className="art-arrow">
              <ArrowUpRightIcon size={12} />
            </span>
          </span>
        </button>

        <footer className="showcase-footer">
          <em className="showcase-quote">{copy.tagline}</em>
          <span className="showcase-est">EST. 1987 · NORTHSTAR UNIVERSITY</span>
        </footer>
      </section>

      <section className="login-panel" aria-label="Student Sign In">
        <header className="login-panel-top">
          <span className="mono-kicker">{copy.welcome}</span>
        </header>

        <div className="login-panel-body">
          <div className="login-card-inner">
            <div className="login-cap-badge">
              <GradCapIcon size={19} />
            </div>

            {signedOutBanner && (
              <div className="inline-notice success" role="status">
                You have been signed out of your student session.
              </div>
            )}

            {!showSignInForm ? (
              <>
                <h2 className="login-heading">{copy.panelTitle}</h2>
                <p className="login-desc">{copy.panelSub}</p>
                <button
                  type="button"
                  className="btn-primary btn-full"
                  onClick={() => setShowSignInForm(true)}
                >
                  <span>{copy.cta}</span>
                  <ArrowRightIcon size={15} />
                </button>
              </>
            ) : (
              <>
                <h2 className="login-heading">Sign in to Northstar</h2>
                <p className="login-desc">
                  Enter your Northstar student credentials to access your dashboard.
                </p>
                <form className="signin-form" onSubmit={handleSubmit} noValidate>
                  <div className="field-group">
                    <label htmlFor="student-email">University email or Student ID</label>
                    <input
                      id="student-email"
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="maya.chen@northstar.edu"
                      autoComplete="username"
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="student-password">Password</label>
                    <input
                      id="student-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />
                  </div>
                  {error && (
                    <div className="inline-notice error" role="alert">
                      {error}
                    </div>
                  )}
                  <button type="submit" className="btn-primary btn-full">
                    <span>Sign in to portal</span>
                    <ArrowRightIcon size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-full"
                    onClick={handleDemoLogin}
                  >
                    Use demo student account (Maya Chen)
                  </button>
                  <button
                    type="button"
                    className="btn-text-back"
                    onClick={() => {
                      setShowSignInForm(false);
                      setError('');
                    }}
                  >
                    ← Back
                  </button>
                </form>
              </>
            )}
          </div>
        </div>

        <footer className="login-panel-footer">
          <div className="login-footer-left">
            <span>© 2025 Northstar University</span>
            <button type="button" className="link-plain" onClick={onOpenPrivacy}>
              Privacy &amp; terms
            </button>
          </div>
          <div className="lang-wrap" ref={langRef}>
            <button
              type="button"
              className="lang-btn"
              aria-expanded={langOpen}
              onClick={() => setLangOpen((o) => !o)}
            >
              <span>{copy.code}</span>
              <ChevronDownIcon size={12} />
            </button>
            {langOpen && (
              <div className="popover-menu lang-menu" role="menu">
                {Object.values(LANDING_COPY).map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={language === item.code}
                    className={`popover-item ${language === item.code ? 'active' : ''}`}
                    onClick={() => {
                      onChangeLanguage(item.code);
                      setLangOpen(false);
                    }}
                  >
                    <span>{item.code}</span>
                    <span className="muted-sm">{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </footer>
      </section>
    </div>
  );
}

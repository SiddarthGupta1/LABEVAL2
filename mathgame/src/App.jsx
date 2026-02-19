import React, { useState } from 'react';
import './App.css';
import LandingPage from './components/LandingPage';
import ModeSelector from './components/ModeSelector';
import FractionBar from './components/FractionBar';
import BalanceScale from './components/BalanceScale';
import AreaGrid from './components/AreaGrid';
import RatioGrid from './components/RatioGrid';
import PercentageBuilder from './components/PercentageBuilder';
import ScreenCapture from './components/ScreenCapture';
import KeyboardShortcutsHelp from './components/KeyboardShortcutsHelp';
import MouseTracker from './components/MouseTracker';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';

export default function App() {
  const [page, setPage] = useState('landing'); // 'landing' or 'activity'
  const [mode, setMode] = useState(null);

  const goToActivities = () => setPage('activity');
  const goToLanding = () => { setPage('landing'); setMode(null); };

  // Global keyboard shortcuts
  useKeyboardShortcuts({ page, goToLanding, onSelectMode: setMode });

  const renderMode = () => {
    switch (mode) {
      case 'fraction':
        return <FractionBar />;
      case 'balance':
        return <BalanceScale />;
      case 'area':
        return <AreaGrid />;
      case 'ratio':
        return <RatioGrid />;
      case 'percentage':
        return <PercentageBuilder />;
      default:
        return (
          <div className="welcome-card">
            <div className="welcome-card__emoji">📐</div>
            <h2 className="welcome-card__title">Choose an activity above</h2>
            <p className="welcome-card__text">
              Pick any math topic to start practicing. Use keys <kbd className="shortcut-kbd">1</kbd>–<kbd className="shortcut-kbd">5</kbd> or click a button.
            </p>
          </div>
        );
    }
  };

  // Landing page
  if (page === 'landing') {
    return (
      <div className="app">
        <nav className="navbar">
          <button className="navbar__brand" onClick={goToLanding}>
            <span className="navbar__logo">Σ</span>
            <span className="navbar__title">Visual Math Builder</span>
          </button>
        </nav>
        <LandingPage onStart={goToActivities} />

        {/* Interaction overlays */}
        <ScreenCapture />
        <KeyboardShortcutsHelp />
        <MouseTracker />
      </div>
    );
  }

  // Activity page
  return (
    <div className="app">
      <nav className="navbar">
        <button className="navbar__brand" onClick={goToLanding}>
          <span className="navbar__logo">Σ</span>
          <span className="navbar__title">Visual Math Builder</span>
        </button>
        <button className="navbar__back" id="back-to-home" onClick={goToLanding}>
          ← Home <kbd className="navbar__kbd">Esc</kbd>
        </button>
      </nav>

      <main className="activity-page">
        <ModeSelector currentMode={mode} onSelectMode={setMode} />
        {renderMode()}
      </main>

      <footer className="footer">
        Visual Math Builder · Built for focused math learning ·
        Press <kbd className="shortcut-kbd shortcut-kbd--footer">?</kbd> for shortcuts
      </footer>

      {/* Interaction overlays */}
      <ScreenCapture />
      <KeyboardShortcutsHelp />
      <MouseTracker />
    </div>
  );
}

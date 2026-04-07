import React from 'react';
import './Header.css';

export default function Header({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'wizard', label: 'Wizard' },
    { id: 'input',  label: 'Manual' },
    { id: 'run',    label: 'Run' },
    { id: 'result', label: 'Results' },
    { id: 'about',  label: 'About' },
  ];

  return (
    <header className="app-header">
      <button
        className="header-brand"
        onClick={() => setActiveTab('home')}
        aria-label="Go to home"
      >
        <span className="brand-mark">◈</span>
        <span className="brand-title">Timetable</span>
      </button>

      <nav className="header-nav">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
}

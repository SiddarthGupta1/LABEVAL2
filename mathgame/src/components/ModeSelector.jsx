import React, { useState } from 'react';

const modes = [
    { id: 'fraction', label: 'Fractions', icon: '▬', color: 'teal', key: '1' },
    { id: 'balance', label: 'Algebra', icon: '⚖', color: 'lavender', key: '2' },
    { id: 'area', label: 'Area', icon: '▦', color: 'coral', key: '3' },
    { id: 'ratio', label: 'Ratios', icon: '▩', color: 'green', key: '4' },
    { id: 'percentage', label: 'Percentage', icon: '%', color: 'gold', key: '5' },
];

export default function ModeSelector({ currentMode, onSelectMode }) {
    const [hoveredMode, setHoveredMode] = useState(null);

    return (
        <nav className="mode-selector" aria-label="Learning mode selector">
            <span className="mode-selector__label" id="mode-label">
                Choose an activity: <span className="mode-selector__hint">(press 1–5 to quick-switch)</span>
            </span>
            <div className="mode-selector__grid" role="group" aria-labelledby="mode-label">
                {modes.map((m) => (
                    <button
                        key={m.id}
                        id={`mode-btn-${m.id}`}
                        className={`mode-btn${currentMode === m.id ? ' mode-btn--active' : ''}${hoveredMode === m.id ? ' mode-btn--hover' : ''}`}
                        onClick={() => onSelectMode(m.id)}
                        onMouseEnter={() => setHoveredMode(m.id)}
                        onMouseLeave={() => setHoveredMode(null)}
                        onDoubleClick={() => {
                            onSelectMode(m.id);
                            // Focus the first input in the activity if it exists
                            setTimeout(() => {
                                const input = document.querySelector('.balance-step__input, .area-grid__answer-input, #lcm-input');
                                if (input) input.focus();
                            }, 100);
                        }}
                        aria-pressed={currentMode === m.id}
                        title={`${m.label} — Press ${m.key} to switch`}
                    >
                        <span className={`mode-btn__icon mode-btn__icon--${m.color}`} aria-hidden="true">
                            {m.icon}
                        </span>
                        {m.label}
                        <kbd className="mode-btn__kbd">{m.key}</kbd>
                    </button>
                ))}
            </div>
        </nav>
    );
}


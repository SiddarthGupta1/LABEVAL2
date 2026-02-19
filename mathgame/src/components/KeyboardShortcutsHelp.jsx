import React, { useState, useEffect } from 'react';

/**
 * KeyboardShortcutsHelp
 * ---------------------
 * A floating "?" button that opens a panel listing every keyboard shortcut.
 * Also toggleable with the `?` (Shift + /) key.
 */

const SHORTCUTS = [
    { keys: ['Esc'], desc: 'Go back to Home page' },
    { keys: ['1'], desc: 'Switch to Fractions' },
    { keys: ['2'], desc: 'Switch to Algebra' },
    { keys: ['3'], desc: 'Switch to Area' },
    { keys: ['4'], desc: 'Switch to Ratios' },
    { keys: ['5'], desc: 'Switch to Percentage' },
    { keys: ['N'], desc: 'Next Problem' },
    { keys: ['C'], desc: 'Check Answer' },
    { keys: ['Enter'], desc: 'Submit input value' },
    { keys: ['Space'], desc: 'Toggle grid cell / segment' },
    { keys: ['↑', '↓'], desc: 'Area Builder: Change rows' },
    { keys: ['←', '→'], desc: 'Area Builder: Change columns' },
    { keys: ['Ctrl', 'Shift', 'S'], desc: 'Capture screenshot' },
    { keys: ['?'], desc: 'Toggle this help panel' },
];

export default function KeyboardShortcutsHelp() {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const handler = (e) => {
            // "?" key (Shift + /)
            if (e.key === '?' && !e.target.closest('input, textarea, [contenteditable]')) {
                e.preventDefault();
                setOpen((v) => !v);
            }
            // Close with Escape when panel is open
            if (e.key === 'Escape' && open) {
                setOpen(false);
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [open]);

    return (
        <>
            <button
                id="keyboard-help-btn"
                className="keyboard-help-btn"
                onClick={() => setOpen((v) => !v)}
                title="Keyboard shortcuts (?)"
                aria-label="Show keyboard shortcuts"
                aria-expanded={open}
            >
                ?
            </button>

            {open && (
                <div className="shortcuts-overlay" onClick={() => setOpen(false)}>
                    <div
                        className="shortcuts-panel"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Keyboard shortcuts"
                    >
                        <div className="shortcuts-panel__header">
                            <h3 className="shortcuts-panel__title">⌨️ Keyboard Shortcuts</h3>
                            <button className="shortcuts-panel__close" onClick={() => setOpen(false)} aria-label="Close">
                                ✕
                            </button>
                        </div>

                        <div className="shortcuts-panel__list">
                            {SHORTCUTS.map((s, i) => (
                                <div key={i} className="shortcut-item">
                                    <div className="shortcut-item__keys">
                                        {s.keys.map((k, j) => (
                                            <span key={j}>
                                                <kbd className="shortcut-kbd">{k}</kbd>
                                                {j < s.keys.length - 1 && <span className="shortcut-plus">+</span>}
                                            </span>
                                        ))}
                                    </div>
                                    <span className="shortcut-item__desc">{s.desc}</span>
                                </div>
                            ))}
                        </div>

                        <p className="shortcuts-panel__footer">
                            Press <kbd className="shortcut-kbd">?</kbd> to toggle this panel
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}

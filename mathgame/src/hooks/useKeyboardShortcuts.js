import { useEffect, useCallback } from 'react';

/**
 * useKeyboardShortcuts
 * --------------------
 * Attaches global keydown listeners for app-wide keyboard shortcuts.
 *
 * Shortcuts:
 *   Escape → go back to home / landing
 *   1–5   → switch to activity mode (only on activity page)
 *   N     → next problem (clicks the visible "Next Problem" button)
 *   C     → check answer (clicks the visible "Check" / "Check Step" button)
 *
 * The hook skips shortcuts when the user is typing inside an <input>,
 * <textarea>, or any element with [contenteditable].
 */

const MODE_KEYS = {
    '1': 'fraction',
    '2': 'balance',
    '3': 'area',
    '4': 'ratio',
    '5': 'percentage',
};

export default function useKeyboardShortcuts({ page, goToLanding, onSelectMode }) {
    const handleKeyDown = useCallback(
        (e) => {
            // Don't intercept when user is typing in an input field
            const tag = e.target.tagName;
            const isEditable =
                tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable;

            if (isEditable) return;

            // Escape → go home
            if (e.key === 'Escape') {
                e.preventDefault();
                goToLanding();
                showShortcutToast('⌨ Escape → Home');
                return;
            }

            // Only these shortcuts work on the activity page
            if (page !== 'activity') return;

            // Number keys 1-5 → switch mode
            if (MODE_KEYS[e.key]) {
                e.preventDefault();
                onSelectMode(MODE_KEYS[e.key]);
                showShortcutToast(`⌨ ${e.key} → ${MODE_KEYS[e.key].charAt(0).toUpperCase() + MODE_KEYS[e.key].slice(1)}`);
                return;
            }

            // N → next problem
            if (e.key === 'n' || e.key === 'N') {
                e.preventDefault();
                const nextBtn =
                    document.getElementById('fraction-next-btn') ||
                    document.getElementById('balance-next-btn') ||
                    document.getElementById('area-next-btn') ||
                    document.getElementById('ratio-next-btn') ||
                    document.getElementById('percent-next-btn');
                if (nextBtn) {
                    nextBtn.click();
                    showShortcutToast('⌨ N → Next Problem');
                }
                return;
            }

            // C → check answer
            if (e.key === 'c' || e.key === 'C') {
                e.preventDefault();
                const checkBtn =
                    document.getElementById('fraction-check-btn') ||
                    document.getElementById('lcm-check-btn') ||
                    document.getElementById('balance-check-0') ||
                    document.getElementById('balance-check-1') ||
                    document.getElementById('area-check-build') ||
                    document.getElementById('area-check-answer') ||
                    document.getElementById('ratio-check-btn') ||
                    document.getElementById('percent-check-0') ||
                    document.getElementById('percent-check-1');
                if (checkBtn) {
                    checkBtn.click();
                    showShortcutToast('⌨ C → Check');
                }
                return;
            }
        },
        [page, goToLanding, onSelectMode]
    );

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
}

/* ---------- Toast helper ---------- */
function showShortcutToast(message) {
    // Remove existing toast
    const existing = document.getElementById('shortcut-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'shortcut-toast';
    toast.textContent = message;
    toast.className = 'shortcut-toast';
    document.body.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
        toast.classList.add('shortcut-toast--visible');
    });

    // Remove after 1.4s
    setTimeout(() => {
        toast.classList.remove('shortcut-toast--visible');
        toast.classList.add('shortcut-toast--exit');
        setTimeout(() => toast.remove(), 300);
    }, 1400);
}

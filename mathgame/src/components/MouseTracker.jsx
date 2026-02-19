import React, { useState, useEffect, useCallback, useRef } from 'react';

/**
 * MouseTracker
 * ------------
 * Adds an interactive cursor trail / glow effect that follows the mouse.
 * Also tracks mouse coordinates & click count in a subtle HUD panel.
 * Provides interactive feedback: ripple effect on every click.
 */

export default function MouseTracker() {
    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const [clicks, setClicks] = useState(0);
    const [showHud, setShowHud] = useState(false);
    const glowRef = useRef(null);
    const rippleTimeoutRef = useRef(null);

    // Track mouse movement for glow effect
    const handleMouseMove = useCallback((e) => {
        setCoords({ x: e.clientX, y: e.clientY });
        if (glowRef.current) {
            glowRef.current.style.left = `${e.clientX}px`;
            glowRef.current.style.top = `${e.clientY}px`;
        }
    }, []);

    // Ripple effect on click
    const handleClick = useCallback((e) => {
        setClicks((c) => c + 1);

        // Create ripple element
        const ripple = document.createElement('div');
        ripple.className = 'click-ripple';
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        document.body.appendChild(ripple);

        // Remove after animation
        if (rippleTimeoutRef.current) clearTimeout(rippleTimeoutRef.current);
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }, []);

    // Toggle HUD with Ctrl + M
    useEffect(() => {
        const handler = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'm') {
                e.preventDefault();
                setShowHud((v) => !v);
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('click', handleClick);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('click', handleClick);
        };
    }, [handleMouseMove, handleClick]);

    return (
        <>
            {/* Cursor glow follower */}
            <div ref={glowRef} className="cursor-glow" aria-hidden="true" />

            {/* Mouse HUD */}
            {showHud && (
                <div className="mouse-hud" aria-label="Mouse tracking info">
                    <div className="mouse-hud__row">
                        <span className="mouse-hud__label">🖱 Position</span>
                        <span className="mouse-hud__value">
                            ({coords.x}, {coords.y})
                        </span>
                    </div>
                    <div className="mouse-hud__row">
                        <span className="mouse-hud__label">👆 Clicks</span>
                        <span className="mouse-hud__value">{clicks}</span>
                    </div>
                    <p className="mouse-hud__hint">Ctrl+M to toggle</p>
                </div>
            )}
        </>
    );
}

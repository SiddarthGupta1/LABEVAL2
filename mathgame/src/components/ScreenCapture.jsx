import React, { useState, useRef, useCallback } from 'react';

/**
 * ScreenCapture
 * -------------
 * Provides a floating "📸 Capture" button that uses html2canvas
 * (loaded from CDN on first use) to take a screenshot of the page,
 * then shows a modal preview with Download & Close. Also supports Ctrl+Shift+S.
 */

export default function ScreenCapture() {
    const [capturing, setCapturing] = useState(false);
    const [preview, setPreview] = useState(null);   // base64 data-url
    const linkRef = useRef(null);

    const captureScreen = useCallback(async () => {
        setCapturing(true);

        try {
            // Dynamically load html2canvas from CDN if not already present
            if (!window.html2canvas) {
                await new Promise((resolve, reject) => {
                    const s = document.createElement('script');
                    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
                    s.onload = resolve;
                    s.onerror = reject;
                    document.head.appendChild(s);
                });
            }

            const canvas = await window.html2canvas(document.body, {
                useCORS: true,
                allowTaint: true,
                backgroundColor: null,
                scale: window.devicePixelRatio || 1,
            });

            const dataUrl = canvas.toDataURL('image/png');
            setPreview(dataUrl);
        } catch (err) {
            console.error('Screen capture failed:', err);
            alert('Screen capture failed. Please try again.');
        } finally {
            setCapturing(false);
        }
    }, []);

    const downloadImage = useCallback(() => {
        if (!preview) return;
        const a = linkRef.current || document.createElement('a');
        a.href = preview;
        a.download = `mathgame-capture-${Date.now()}.png`;
        a.click();
    }, [preview]);

    const close = () => setPreview(null);

    // Global Ctrl+Shift+S shortcut
    React.useEffect(() => {
        const handler = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'S') {
                e.preventDefault();
                captureScreen();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [captureScreen]);

    return (
        <>
            {/* Floating capture button */}
            <button
                id="screen-capture-btn"
                className="screen-capture-btn"
                onClick={captureScreen}
                disabled={capturing}
                title="Take a screenshot (Ctrl+Shift+S)"
                aria-label="Capture screenshot"
            >
                {capturing ? (
                    <span className="screen-capture-btn__spinner" />
                ) : (
                    '📸'
                )}
                <span className="screen-capture-btn__label">
                    {capturing ? 'Capturing…' : 'Capture'}
                </span>
            </button>

            {/* Preview modal */}
            {preview && (
                <div className="capture-modal-overlay" onClick={close} role="dialog" aria-modal="true" aria-label="Screenshot preview">
                    <div className="capture-modal" onClick={(e) => e.stopPropagation()}>
                        <h3 className="capture-modal__title">📸 Screenshot Preview</h3>
                        <div className="capture-modal__img-wrapper">
                            <img src={preview} alt="Screenshot preview" className="capture-modal__img" />
                        </div>
                        <div className="capture-modal__actions">
                            <button className="btn btn--primary" onClick={downloadImage}>
                                ⬇ Download PNG
                            </button>
                            <button className="btn btn--secondary" onClick={close}>
                                ✕ Close
                            </button>
                        </div>
                        <p className="capture-modal__hint">Press <kbd>Esc</kbd> to close</p>
                    </div>
                    {/* eslint-disable-next-line jsx-a11y/anchor-has-content */}
                    <a ref={linkRef} style={{ display: 'none' }} href="/" aria-hidden="true">dl</a>
                </div>
            )}
        </>
    );
}

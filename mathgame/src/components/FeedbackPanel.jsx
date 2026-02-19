import React from 'react';

export default function FeedbackPanel({ status }) {
    if (!status) return null;

    const isCorrect = status === 'correct';

    return (
        <div
            className={`feedback-panel ${isCorrect ? 'feedback-panel--correct' : 'feedback-panel--tryagain'}`}
            role="alert"
            aria-live="assertive"
            id="feedback-panel"
        >
            {isCorrect ? '✓  Correct' : '✗  Try Again'}
        </div>
    );
}

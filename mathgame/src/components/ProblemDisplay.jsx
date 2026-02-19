import React from 'react';

export default function ProblemDisplay({ title, problemText, instruction }) {
    return (
        <section className="problem-display" aria-label="Current problem">
            <h2 className="problem-display__title">{title}</h2>
            <p className="problem-display__text" id="problem-text">
                {problemText}
            </p>
            <p className="problem-display__instruction">{instruction}</p>
        </section>
    );
}

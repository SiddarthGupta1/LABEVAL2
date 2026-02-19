import React, { useState, useCallback } from 'react';
import ProblemDisplay from './ProblemDisplay';
import FeedbackPanel from './FeedbackPanel';

/* ---------- Problem bank ---------- */
const PROBLEMS = [
    { a: 2, b: 3, total: 10 },
    { a: 1, b: 4, total: 10 },
    { a: 3, b: 2, total: 10 },
    { a: 1, b: 3, total: 8 },
    { a: 3, b: 1, total: 8 },
    { a: 5, b: 3, total: 8 },
    { a: 2, b: 5, total: 7 },
    { a: 4, b: 1, total: 10 },
];

const GRID_COLS = 5;

/* Color cycle: empty → A → B → empty */
function nextColor(current) {
    if (current === 'empty') return 'a';
    if (current === 'a') return 'b';
    return 'empty';
}

export default function RatioGrid() {
    const [problemIndex, setProblemIndex] = useState(0);
    const problem = PROBLEMS[problemIndex];
    const gridRows = Math.ceil(problem.total / GRID_COLS);
    const totalCells = gridRows * GRID_COLS;

    const [cells, setCells] = useState(Array(totalCells).fill('empty'));
    const [feedback, setFeedback] = useState(null);

    const resetForProblem = useCallback(
        (idx) => {
            const p = PROBLEMS[idx];
            const rows = Math.ceil(p.total / GRID_COLS);
            setCells(Array(rows * GRID_COLS).fill('empty'));
            setFeedback(null);
        },
        []
    );

    const toggleCell = (index) => {
        // Only allow coloring within the "total" cells
        if (index >= problem.total) return;
        setCells((prev) => {
            const copy = [...prev];
            copy[index] = nextColor(copy[index]);
            return copy;
        });
        setFeedback(null);
    };

    const countA = cells.filter((c) => c === 'a').length;
    const countB = cells.filter((c) => c === 'b').length;

    const check = () => {
        // Need exactly the right ratio counts and total colored = a + b portion of total
        const expectedA = problem.a;
        const expectedB = problem.b;
        const unit = problem.total / (expectedA + expectedB);
        const targetA = expectedA * unit;
        const targetB = expectedB * unit;

        if (countA === targetA && countB === targetB) {
            setFeedback('correct');
        } else {
            setFeedback('tryagain');
        }
    };

    const nextProblem = () => {
        const idx = (problemIndex + 1) % PROBLEMS.length;
        setProblemIndex(idx);
        resetForProblem(idx);
    };

    const unit = problem.total / (problem.a + problem.b);
    const targetA = problem.a * unit;
    const targetB = problem.b * unit;

    return (
        <div className="ratio-grid-builder">
            <ProblemDisplay
                title="Ratio Grid"
                problemText={`Represent the ratio ${problem.a} : ${problem.b}`}
                instruction={`Color ${targetA} blocks blue and ${targetB} blocks orange out of ${problem.total} blocks to show the ratio ${problem.a}:${problem.b}. Click a block to cycle through colors.`}
            />

            {/* Legend */}
            <div className="ratio-grid-legend">
                <div className="ratio-grid-legend__item">
                    <span className="ratio-grid-legend__swatch ratio-grid-legend__swatch--a" />
                    Blue ({countA} / {targetA})
                </div>
                <div className="ratio-grid-legend__item">
                    <span className="ratio-grid-legend__swatch ratio-grid-legend__swatch--b" />
                    Orange ({countB} / {targetB})
                </div>
                <div className="ratio-grid-legend__item">
                    <span className="ratio-grid-legend__swatch ratio-grid-legend__swatch--empty" />
                    Empty
                </div>
            </div>

            {/* Grid */}
            <div
                className="ratio-grid"
                style={{ gridTemplateColumns: `repeat(${GRID_COLS}, 48px)` }}
                role="group"
                aria-label="Ratio coloring grid"
            >
                {cells.map((color, i) => {
                    const isActive = i < problem.total;
                    return (
                        <div
                            key={i}
                            id={`ratio-cell-${i}`}
                            className={`ratio-grid__cell${color === 'a' ? ' ratio-grid__cell--a' : ''}${color === 'b' ? ' ratio-grid__cell--b' : ''}`}
                            style={!isActive ? { opacity: 0.25, cursor: 'default' } : undefined}
                            onClick={() => isActive && toggleCell(i)}
                            role="button"
                            tabIndex={isActive ? 0 : -1}
                            aria-label={`Cell ${i + 1}${!isActive ? ' (inactive)' : ''}`}
                            onKeyDown={(e) => {
                                if (isActive && (e.key === 'Enter' || e.key === ' ')) toggleCell(i);
                            }}
                        />
                    );
                })}
            </div>

            <p className="ratio-status">
                Current: {countA} blue, {countB} orange ({countA + countB} of {problem.total} colored)
            </p>

            <FeedbackPanel status={feedback} />

            <div className="action-row">
                <button id="ratio-check-btn" className="btn btn--primary" onClick={check}>
                    Check
                </button>
                <button id="ratio-next-btn" className="btn btn--secondary" onClick={nextProblem}>
                    Next Problem
                </button>
            </div>
        </div>
    );
}

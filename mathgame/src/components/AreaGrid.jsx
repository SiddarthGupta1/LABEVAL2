import React, { useState, useEffect, useCallback } from 'react';
import ProblemDisplay from './ProblemDisplay';
import FeedbackPanel from './FeedbackPanel';

/* ---------- Problem bank ---------- */
const PROBLEMS = [
    { rows: 3, cols: 4, area: 12 },
    { rows: 5, cols: 6, area: 30 },
    { rows: 2, cols: 7, area: 14 },
    { rows: 4, cols: 5, area: 20 },
    { rows: 6, cols: 3, area: 18 },
    { rows: 7, cols: 4, area: 28 },
    { rows: 3, cols: 8, area: 24 },
    { rows: 5, cols: 5, area: 25 },
];

export default function AreaGrid() {
    const [problemIndex, setProblemIndex] = useState(0);
    const [userRows, setUserRows] = useState(1);
    const [userCols, setUserCols] = useState(1);
    const [step, setStep] = useState(1); // 1 = build, 2 = answer, 3 = done
    const [answer, setAnswer] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [hoveredTile, setHoveredTile] = useState(null);

    const problem = PROBLEMS[problemIndex];

    const reset = (idx) => {
        setProblemIndex(idx);
        setUserRows(1);
        setUserCols(1);
        setStep(1);
        setAnswer('');
        setFeedback(null);
        setHoveredTile(null);
    };

    const checkBuild = () => {
        if (userRows === problem.rows && userCols === problem.cols) {
            setStep(2);
            setFeedback('correct');
        } else {
            setFeedback('tryagain');
        }
    };

    const checkAnswer = () => {
        const val = parseInt(answer, 10);
        if (val === problem.area) {
            setStep(3);
            setFeedback('correct');
        } else {
            setFeedback('tryagain');
        }
    };

    const nextProblem = () => {
        reset((problemIndex + 1) % PROBLEMS.length);
    };

    /* ---- Arrow key support for rows/cols ---- */
    const handleArrowKeys = useCallback(
        (e) => {
            if (step !== 1) return;
            // Skip when focused on an input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            switch (e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    setUserRows((r) => Math.min(10, r + 1));
                    setFeedback(null);
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    setUserRows((r) => Math.max(1, r - 1));
                    setFeedback(null);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    setUserCols((c) => Math.min(10, c + 1));
                    setFeedback(null);
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    setUserCols((c) => Math.max(1, c - 1));
                    setFeedback(null);
                    break;
                default:
                    break;
            }
        },
        [step]
    );

    useEffect(() => {
        window.addEventListener('keydown', handleArrowKeys);
        return () => window.removeEventListener('keydown', handleArrowKeys);
    }, [handleArrowKeys]);

    const instruction = () => {
        if (step === 1) return `Step 1: Build a rectangle with ${problem.rows} rows and ${problem.cols} columns. Use ↑↓ arrow keys for rows, ←→ for columns, or the buttons below.`;
        if (step === 2) return `Step 2: Count all the tiles. What is the total area (${problem.rows} × ${problem.cols})?`;
        return `Done! The area is ${problem.area} square units.`;
    };

    return (
        <div className="area-grid-builder">
            <ProblemDisplay
                title="Area Builder"
                problemText={`Build a ${problem.rows} × ${problem.cols} rectangle`}
                instruction={instruction()}
            />

            {/* Controls */}
            {step === 1 && (
                <div className="area-grid-controls">
                    <div className="area-grid-control">
                        <span className="area-grid-control__label">Rows <kbd className="shortcut-kbd shortcut-kbd--inline">↑↓</kbd></span>
                        <div className="area-grid-control__row">
                            <button
                                id="area-rows-minus"
                                className="btn btn--secondary btn--small"
                                onClick={() => { setUserRows((r) => Math.max(1, r - 1)); setFeedback(null); }}
                                aria-label="Decrease rows"
                            >
                                −
                            </button>
                            <span className="area-grid-control__value" id="area-rows-value">
                                {userRows}
                            </span>
                            <button
                                id="area-rows-plus"
                                className="btn btn--secondary btn--small"
                                onClick={() => { setUserRows((r) => Math.min(10, r + 1)); setFeedback(null); }}
                                aria-label="Increase rows"
                            >
                                +
                            </button>
                        </div>
                    </div>
                    <div className="area-grid-control">
                        <span className="area-grid-control__label">Columns <kbd className="shortcut-kbd shortcut-kbd--inline">←→</kbd></span>
                        <div className="area-grid-control__row">
                            <button
                                id="area-cols-minus"
                                className="btn btn--secondary btn--small"
                                onClick={() => { setUserCols((c) => Math.max(1, c - 1)); setFeedback(null); }}
                                aria-label="Decrease columns"
                            >
                                −
                            </button>
                            <span className="area-grid-control__value" id="area-cols-value">
                                {userCols}
                            </span>
                            <button
                                id="area-cols-plus"
                                className="btn btn--secondary btn--small"
                                onClick={() => { setUserCols((c) => Math.min(10, c + 1)); setFeedback(null); }}
                                aria-label="Increase columns"
                            >
                                +
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Grid */}
            <div
                className="area-grid"
                style={{ gridTemplateColumns: `repeat(${userCols}, 44px)` }}
                role="img"
                aria-label={`Grid of ${userRows} rows by ${userCols} columns`}
            >
                {Array.from({ length: userRows * userCols }).map((_, i) => {
                    const row = Math.floor(i / userCols) + 1;
                    const col = (i % userCols) + 1;
                    return (
                        <div
                            key={i}
                            className={`area-grid__tile${hoveredTile === i ? ' area-grid__tile--hover' : ''}`}
                            onMouseEnter={() => setHoveredTile(i)}
                            onMouseLeave={() => setHoveredTile(null)}
                            title={`Row ${row}, Col ${col}`}
                        >
                            {i + 1}
                        </div>
                    );
                })}
            </div>

            {/* Tile info on hover */}
            {hoveredTile !== null && (
                <p className="area-grid__hover-info">
                    🖱 Tile #{hoveredTile + 1} — Row {Math.floor(hoveredTile / userCols) + 1}, Column {(hoveredTile % userCols) + 1}
                </p>
            )}

            {/* Answer input */}
            {step === 2 && (
                <div className="area-grid__answer-row">
                    <span className="area-grid__answer-label">Total area =</span>
                    <input
                        id="area-answer-input"
                        className="area-grid__answer-input"
                        type="number"
                        value={answer}
                        onChange={(e) => { setAnswer(e.target.value); setFeedback(null); }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') checkAnswer();
                        }}
                        aria-label="Enter the total area"
                    />
                    <button
                        id="area-check-answer"
                        className="btn btn--primary btn--small"
                        onClick={checkAnswer}
                    >
                        Check
                    </button>
                </div>
            )}

            <FeedbackPanel status={feedback} />

            <div className="action-row">
                {step === 1 && (
                    <button id="area-check-build" className="btn btn--primary" onClick={checkBuild}>
                        Check Grid
                    </button>
                )}
                <button id="area-next-btn" className="btn btn--secondary" onClick={nextProblem}>
                    Next Problem
                </button>
            </div>
        </div>
    );
}

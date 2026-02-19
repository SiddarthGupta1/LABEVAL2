import React, { useState, useReducer, useCallback } from 'react';
import ProblemDisplay from './ProblemDisplay';
import FeedbackPanel from './FeedbackPanel';

/* ---------- Math helpers ---------- */
function gcd(a, b) {
    while (b) { [a, b] = [b, a % b]; }
    return a;
}
function lcm(a, b) {
    return (a * b) / gcd(a, b);
}

/* ---------- Problem bank ---------- */
// Problems can have same OR different denominators
const RAW_PROBLEMS = [
    // Same denominator
    { a: { n: 1, d: 4 }, b: { n: 2, d: 4 }, op: '+' },
    { a: { n: 3, d: 4 }, b: { n: 1, d: 4 }, op: '-' },
    // Different denominators (LCM needed)
    { a: { n: 1, d: 2 }, b: { n: 1, d: 3 }, op: '+' },
    { a: { n: 1, d: 3 }, b: { n: 1, d: 4 }, op: '+' },
    { a: { n: 2, d: 3 }, b: { n: 1, d: 6 }, op: '+' },
    { a: { n: 3, d: 4 }, b: { n: 1, d: 2 }, op: '-' },
    { a: { n: 5, d: 6 }, b: { n: 1, d: 3 }, op: '-' },
    { a: { n: 1, d: 2 }, b: { n: 1, d: 4 }, op: '+' },
    { a: { n: 2, d: 5 }, b: { n: 1, d: 10 }, op: '+' },
    { a: { n: 3, d: 4 }, b: { n: 1, d: 8 }, op: '+' },
];

// Pre-compute each problem's LCM, converted fractions, and answer
const PROBLEMS = RAW_PROBLEMS.map((p) => {
    const commonD = lcm(p.a.d, p.b.d);
    const convA = { n: p.a.n * (commonD / p.a.d), d: commonD };
    const convB = { n: p.b.n * (commonD / p.b.d), d: commonD };
    const answerN = p.op === '+' ? convA.n + convB.n : convA.n - convB.n;
    const needsLCM = p.a.d !== p.b.d;
    return {
        ...p,
        commonD,
        convA,
        convB,
        answer: { n: answerN, d: commonD },
        needsLCM,
    };
});

function fmtFrac(f) {
    return `${f.n}/${f.d}`;
}

/* ---------- Steps for each problem ---------- */
// For same-denominator problems: 3 steps (shade A, shade B, shade result)
// For different-denominator problems: 5 steps (find LCM, shade converted A, shade converted B, shade result, done)
function getSteps(problem) {
    if (!problem.needsLCM) {
        return [
            { id: 'shadeA', bar: 'A', label: `Shade ${fmtFrac(problem.a)} on the first bar` },
            { id: 'shadeB', bar: 'B', label: `Shade ${fmtFrac(problem.b)} on the second bar` },
            { id: 'shadeResult', bar: 'R', label: `Shade the answer on the result bar` },
        ];
    }
    return [
        { id: 'findLCM', bar: null, label: `Find the common denominator (LCM) of ${problem.a.d} and ${problem.b.d}` },
        { id: 'shadeA', bar: 'A', label: `Shade ${fmtFrac(problem.a)} = ${fmtFrac(problem.convA)} on the first bar (${problem.commonD} segments)` },
        { id: 'shadeB', bar: 'B', label: `Shade ${fmtFrac(problem.b)} = ${fmtFrac(problem.convB)} on the second bar` },
        { id: 'shadeResult', bar: 'R', label: `Shade the answer (${fmtFrac(problem.convA)} ${problem.op} ${fmtFrac(problem.convB)}) on the result bar` },
    ];
}

/* ---------- Reducer ---------- */
const initialState = (problem) => {
    const steps = getSteps(problem);
    return {
        problem,
        steps,
        currentStep: 0,
        filledA: Array(problem.commonD).fill(false),
        filledB: Array(problem.commonD).fill(false),
        filledResult: Array(problem.commonD).fill(false),
        lcmInput: '',
        feedback: null,
        done: false,
    };
};

function reducer(state, action) {
    switch (action.type) {
        case 'TOGGLE_A': {
            const stepId = state.steps[state.currentStep]?.id;
            if (stepId !== 'shadeA') return state;
            const arr = [...state.filledA];
            arr[action.index] = !arr[action.index];
            return { ...state, filledA: arr, feedback: null };
        }
        case 'TOGGLE_B': {
            const stepId = state.steps[state.currentStep]?.id;
            if (stepId !== 'shadeB') return state;
            const arr = [...state.filledB];
            arr[action.index] = !arr[action.index];
            return { ...state, filledB: arr, feedback: null };
        }
        case 'TOGGLE_RESULT': {
            const stepId = state.steps[state.currentStep]?.id;
            if (stepId !== 'shadeResult') return state;
            const arr = [...state.filledResult];
            arr[action.index] = !arr[action.index];
            return { ...state, filledResult: arr, feedback: null };
        }
        case 'LCM_INPUT':
            return { ...state, lcmInput: action.value, feedback: null };
        case 'CHECK': {
            const step = state.steps[state.currentStep];
            if (!step) return state;

            if (step.id === 'findLCM') {
                const val = parseInt(state.lcmInput, 10);
                if (val === state.problem.commonD) {
                    const next = state.currentStep + 1;
                    return { ...state, currentStep: next, feedback: 'correct', lcmInput: '' };
                }
                return { ...state, feedback: 'tryagain' };
            }
            if (step.id === 'shadeA') {
                const count = state.filledA.filter(Boolean).length;
                if (count === state.problem.convA.n) {
                    return { ...state, currentStep: state.currentStep + 1, feedback: 'correct' };
                }
                return { ...state, feedback: 'tryagain' };
            }
            if (step.id === 'shadeB') {
                const count = state.filledB.filter(Boolean).length;
                if (count === state.problem.convB.n) {
                    return { ...state, currentStep: state.currentStep + 1, feedback: 'correct' };
                }
                return { ...state, feedback: 'tryagain' };
            }
            if (step.id === 'shadeResult') {
                const count = state.filledResult.filter(Boolean).length;
                if (count === state.problem.answer.n) {
                    return { ...state, currentStep: state.currentStep + 1, feedback: 'correct', done: true };
                }
                return { ...state, feedback: 'tryagain' };
            }
            return state;
        }
        case 'RESET':
            return initialState(action.problem);
        default:
            return state;
    }
}

/* ---------- Single Bar Row ---------- */
function BarRow({ label, segments, toggleType, stepId, currentStepId, isDone, filledClass, dispatch }) {
    const isActive = currentStepId === stepId;

    return (
        <div className={`fraction-bar-group${isDone ? ' fraction-bar-group--done' : ''}${isActive ? ' fraction-bar-group--active' : ''}`}>
            <span className="fraction-bar-group__label">
                {label}
                {isDone && ' ✓'}
                {isActive && ' ← Click segments here'}
            </span>
            <div
                className="fraction-bar"
                role="group"
                aria-label={label}
                style={
                    !isActive && !isDone
                        ? { opacity: 0.4, pointerEvents: 'none' }
                        : isDone
                            ? { opacity: 0.85, pointerEvents: 'none' }
                            : undefined
                }
            >
                {segments.map((filled, i) => (
                    <div
                        key={i}
                        className={`fraction-bar__segment${filled ? ` ${filledClass}` : ''}`}
                        style={{ cursor: isActive ? 'pointer' : 'default' }}
                        onClick={() => isActive && dispatch({ type: toggleType, index: i })}
                        role="button"
                        tabIndex={isActive ? 0 : -1}
                        aria-pressed={filled}
                        aria-label={`Segment ${i + 1}`}
                        aria-disabled={!isActive}
                        onKeyDown={(e) => {
                            if (isActive && (e.key === 'Enter' || e.key === ' ')) {
                                e.preventDefault();
                                dispatch({ type: toggleType, index: i });
                            }
                        }}
                    >
                        {i + 1}
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ---------- Component ---------- */
export default function FractionBar() {
    const [problemIndex, setProblemIndex] = useState(0);
    const problem = PROBLEMS[problemIndex];
    const [state, dispatch] = useReducer(reducer, problem, initialState);

    const nextProblem = useCallback(() => {
        const idx = (problemIndex + 1) % PROBLEMS.length;
        setProblemIndex(idx);
        dispatch({ type: 'RESET', problem: PROBLEMS[idx] });
    }, [problemIndex]);

    const currentStepObj = state.steps[state.currentStep];
    const currentStepId = currentStepObj?.id || null;
    const totalSteps = state.steps.length;

    const stepLabel = () => {
        if (state.done) return 'All steps complete! Press Next Problem to continue.';
        return `Step ${state.currentStep + 1} of ${totalSteps}: ${currentStepObj.label}`;
    };

    // Determine which bar steps are done
    const shadeAIndex = state.steps.findIndex((s) => s.id === 'shadeA');
    const shadeBIndex = state.steps.findIndex((s) => s.id === 'shadeB');
    const shadeRIndex = state.steps.findIndex((s) => s.id === 'shadeResult');

    const isBarADone = state.currentStep > shadeAIndex;
    const isBarBDone = state.currentStep > shadeBIndex;
    const isBarRDone = state.currentStep > shadeRIndex;

    // Labels for the bars
    const barALabel = problem.needsLCM
        ? `First fraction: ${fmtFrac(problem.a)} = ${fmtFrac(problem.convA)}`
        : `First fraction: ${fmtFrac(problem.a)}`;
    const barBLabel = problem.needsLCM
        ? `Second fraction: ${fmtFrac(problem.b)} = ${fmtFrac(problem.convB)}`
        : `Second fraction: ${fmtFrac(problem.b)}`;
    const barRLabel = `Result: ${fmtFrac(problem.convA)} ${problem.op} ${fmtFrac(problem.convB)}`;

    return (
        <div className="fraction-bar-builder">
            <ProblemDisplay
                title="Fraction Bar Builder"
                problemText={`${fmtFrac(problem.a)} ${problem.op} ${fmtFrac(problem.b)} = ?`}
                instruction={stepLabel()}
            />

            {/* LCM info banner for different denominators */}
            {problem.needsLCM && (
                <div className="lcm-info">
                    {currentStepId === 'findLCM' ? (
                        <>
                            <p className="lcm-info__text">
                                The denominators are different ({problem.a.d} and {problem.b.d}).
                                Find the Least Common Multiple (LCM) to make them the same.
                            </p>
                            <div className="lcm-info__input-row">
                                <span className="lcm-info__label">LCM of {problem.a.d} and {problem.b.d} =</span>
                                <input
                                    id="lcm-input"
                                    className="balance-step__input"
                                    type="number"
                                    value={state.lcmInput}
                                    onChange={(e) => dispatch({ type: 'LCM_INPUT', value: e.target.value })}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') dispatch({ type: 'CHECK' });
                                    }}
                                    aria-label="Enter the LCM"
                                />
                                <button
                                    id="lcm-check-btn"
                                    className="btn btn--primary btn--small"
                                    onClick={() => dispatch({ type: 'CHECK' })}
                                >
                                    Check
                                </button>
                            </div>
                        </>
                    ) : (
                        <p className="lcm-info__text lcm-info__text--done">
                            ✓ Common denominator (LCM) = {problem.commonD}.
                            So {fmtFrac(problem.a)} = {fmtFrac(problem.convA)} and {fmtFrac(problem.b)} = {fmtFrac(problem.convB)}.
                        </p>
                    )}
                </div>
            )}

            {/* Only show bars after LCM step is done (or if same denominator) */}
            {(!problem.needsLCM || state.currentStep > 0) && (
                <>
                    <BarRow
                        label={barALabel}
                        segments={state.filledA}
                        toggleType="TOGGLE_A"
                        stepId="shadeA"
                        currentStepId={currentStepId}
                        isDone={isBarADone}
                        filledClass="fraction-bar__segment--filled"
                        dispatch={dispatch}
                    />

                    <BarRow
                        label={barBLabel}
                        segments={state.filledB}
                        toggleType="TOGGLE_B"
                        stepId="shadeB"
                        currentStepId={currentStepId}
                        isDone={isBarBDone}
                        filledClass="fraction-bar__segment--filled-alt"
                        dispatch={dispatch}
                    />

                    <BarRow
                        label={barRLabel}
                        segments={state.filledResult}
                        toggleType="TOGGLE_RESULT"
                        stepId="shadeResult"
                        currentStepId={currentStepId}
                        isDone={isBarRDone}
                        filledClass="fraction-bar__segment--filled"
                        dispatch={dispatch}
                    />
                </>
            )}

            <FeedbackPanel status={state.feedback} />

            <div className="action-row">
                {!state.done && currentStepId !== 'findLCM' && (
                    <button
                        id="fraction-check-btn"
                        className="btn btn--primary"
                        onClick={() => dispatch({ type: 'CHECK' })}
                    >
                        Check Step {state.currentStep + 1}
                    </button>
                )}
                <button
                    id="fraction-next-btn"
                    className="btn btn--secondary"
                    onClick={nextProblem}
                >
                    Next Problem
                </button>
            </div>
        </div>
    );
}

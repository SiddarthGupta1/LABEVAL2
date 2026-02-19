import React, { useState, useReducer, useCallback } from 'react';
import ProblemDisplay from './ProblemDisplay';
import FeedbackPanel from './FeedbackPanel';

/* ---------- Problem bank ---------- */
const PROBLEMS = [
    {
        equation: '2x + 3 = 11',
        varCoeff: 2,
        constant: 3,
        rhs: 11,
        steps: [
            { prompt: 'Subtract 3 from both sides. What is 11 − 3?', answer: 8 },
            { prompt: 'Divide both sides by 2. What is 8 ÷ 2?', answer: 4 },
        ],
        solution: 4,
    },
    {
        equation: '3x + 5 = 20',
        varCoeff: 3,
        constant: 5,
        rhs: 20,
        steps: [
            { prompt: 'Subtract 5 from both sides. What is 20 − 5?', answer: 15 },
            { prompt: 'Divide both sides by 3. What is 15 ÷ 3?', answer: 5 },
        ],
        solution: 5,
    },
    {
        equation: '4x + 2 = 18',
        varCoeff: 4,
        constant: 2,
        rhs: 18,
        steps: [
            { prompt: 'Subtract 2 from both sides. What is 18 − 2?', answer: 16 },
            { prompt: 'Divide both sides by 4. What is 16 ÷ 4?', answer: 4 },
        ],
        solution: 4,
    },
    {
        equation: '5x + 10 = 35',
        varCoeff: 5,
        constant: 10,
        rhs: 35,
        steps: [
            { prompt: 'Subtract 10 from both sides. What is 35 − 10?', answer: 25 },
            { prompt: 'Divide both sides by 5. What is 25 ÷ 5?', answer: 5 },
        ],
        solution: 5,
    },
    {
        equation: 'x + 7 = 12',
        varCoeff: 1,
        constant: 7,
        rhs: 12,
        steps: [
            { prompt: 'Subtract 7 from both sides. What is 12 − 7?', answer: 5 },
        ],
        solution: 5,
    },
    {
        equation: '6x + 1 = 19',
        varCoeff: 6,
        constant: 1,
        rhs: 19,
        steps: [
            { prompt: 'Subtract 1 from both sides. What is 19 − 1?', answer: 18 },
            { prompt: 'Divide both sides by 6. What is 18 ÷ 6?', answer: 3 },
        ],
        solution: 3,
    },
];

/* ---------- Reducer ---------- */
const init = (problem) => ({
    problem,
    currentStep: 0,
    answers: [],
    inputValue: '',
    feedback: null,
    done: false,
});

function reducer(state, action) {
    switch (action.type) {
        case 'INPUT':
            return { ...state, inputValue: action.value, feedback: null };
        case 'CHECK': {
            const step = state.problem.steps[state.currentStep];
            const val = parseInt(state.inputValue, 10);
            if (val === step.answer) {
                const newAnswers = [...state.answers, val];
                const nextStep = state.currentStep + 1;
                const done = nextStep >= state.problem.steps.length;
                return {
                    ...state,
                    answers: newAnswers,
                    currentStep: done ? state.currentStep : nextStep,
                    inputValue: '',
                    feedback: 'correct',
                    done,
                };
            }
            return { ...state, feedback: 'tryagain' };
        }
        case 'RESET':
            return init(action.problem);
        default:
            return state;
    }
}

/* ---------- Visual blocks ---------- */
function Blocks({ count, type, label }) {
    return (
        <div className="scale-blocks" aria-label={label}>
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className={`scale-block scale-block--${type}`}>
                    {type === 'variable' ? 'x' : '1'}
                </div>
            ))}
        </div>
    );
}

/* ---------- Component ---------- */
export default function BalanceScale() {
    const [problemIndex, setProblemIndex] = useState(0);
    const problem = PROBLEMS[problemIndex];
    const [state, dispatch] = useReducer(reducer, problem, init);

    const nextProblem = useCallback(() => {
        const idx = (problemIndex + 1) % PROBLEMS.length;
        setProblemIndex(idx);
        dispatch({ type: 'RESET', problem: PROBLEMS[idx] });
    }, [problemIndex]);

    // Current visual state of the equation
    const p = state.problem;
    let leftVar = p.varCoeff;
    let leftConst = p.constant;
    let rightVal = p.rhs;

    // After step 0 (subtracted constant)
    if (state.answers.length >= 1) {
        leftConst = 0;
        rightVal = state.answers[0];
    }
    // After step 1 (divided by coefficient)
    if (state.answers.length >= 2) {
        leftVar = 1;
        rightVal = state.answers[1];
    }

    return (
        <div className="balance-scale">
            <ProblemDisplay
                title="Algebra Balance Scale"
                problemText={p.equation}
                instruction={
                    state.done
                        ? `Done! x = ${p.solution}`
                        : `Step ${state.currentStep + 1} of ${p.steps.length}: ${p.steps[state.currentStep].prompt}`
                }
            />

            {/* Visual equation */}
            <div className="balance-scale__equation" aria-label="Visual equation">
                <div className="scale-side" aria-label="Left side">
                    <span className="scale-side__label">Left Side</span>
                    <Blocks count={leftVar} type="variable" label="Variable blocks" />
                    {leftConst > 0 && (
                        <Blocks count={leftConst} type="number" label="Constant blocks" />
                    )}
                </div>

                <span className="scale-equals" aria-hidden="true">
                    =
                </span>

                <div className="scale-side" aria-label="Right side">
                    <span className="scale-side__label">Right Side</span>
                    <Blocks count={rightVal} type="number" label="Number blocks" />
                </div>
            </div>

            {/* Steps */}
            <div className="balance-steps">
                {p.steps.map((step, i) => {
                    const isDone = i < state.currentStep || state.done;
                    const isActive = i === state.currentStep && !state.done;
                    return (
                        <div
                            key={i}
                            className={`balance-step${isActive ? ' balance-step--active' : ''}${isDone ? ' balance-step--done' : ''}`}
                        >
                            <p className="balance-step__prompt">
                                {isDone ? `✓ ${step.prompt} → ${step.answer}` : step.prompt}
                            </p>
                            {isActive && (
                                <div className="balance-step__input-row">
                                    <input
                                        id={`balance-input-${i}`}
                                        className="balance-step__input"
                                        type="number"
                                        value={state.inputValue}
                                        onChange={(e) => dispatch({ type: 'INPUT', value: e.target.value })}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') dispatch({ type: 'CHECK' });
                                        }}
                                        aria-label="Your answer"
                                    />
                                    <button
                                        id={`balance-check-${i}`}
                                        className="btn btn--primary btn--small"
                                        onClick={() => dispatch({ type: 'CHECK' })}
                                    >
                                        Check
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <FeedbackPanel status={state.feedback} />

            <div className="action-row">
                <button
                    id="balance-next-btn"
                    className="btn btn--secondary"
                    onClick={nextProblem}
                >
                    Next Problem
                </button>
            </div>
        </div>
    );
}

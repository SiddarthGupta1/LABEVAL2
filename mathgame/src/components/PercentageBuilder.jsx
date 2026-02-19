import React, { useState, useReducer, useCallback } from 'react';
import ProblemDisplay from './ProblemDisplay';
import FeedbackPanel from './FeedbackPanel';

/* ---------- Word Problem Bank ---------- */
const PROBLEMS = [
    {
        story: 'A pizza has 8 slices. You ate 2 slices. What percentage of the pizza did you eat?',
        hint: 'Divide the part by the whole, then multiply by 100.',
        steps: [
            { prompt: 'What fraction did you eat? Type the numerator (top number) of eaten/total.', answer: 2 },
            { prompt: 'The fraction is 2/8. What is 2 ÷ 8 × 100?', answer: 25 },
        ],
        finalAnswer: 25,
        barLabel: 'Pizza eaten',
    },
    {
        story: 'There are 20 students in a class. 15 students passed the test. What percentage of students passed?',
        hint: 'Passed ÷ Total × 100',
        steps: [
            { prompt: 'How many students passed? (numerator)', answer: 15 },
            { prompt: 'What is 15 ÷ 20 × 100?', answer: 75 },
        ],
        finalAnswer: 75,
        barLabel: 'Students who passed',
    },
    {
        story: 'A shirt costs ₹400. It is on sale for 20% off. How much money do you save?',
        hint: '20% of 400 = ?',
        steps: [
            { prompt: 'What is 20% written as a decimal? (Multiply answer by 100) → What is 20% of 400?', answer: 80 },
        ],
        finalAnswer: 20,
        barLabel: 'Discount',
    },
    {
        story: 'You scored 18 out of 25 in a quiz. What is your percentage score?',
        hint: 'Score ÷ Total × 100',
        steps: [
            { prompt: 'What is 18 ÷ 25 × 100?', answer: 72 },
        ],
        finalAnswer: 72,
        barLabel: 'Quiz score',
    },
    {
        story: 'A water tank holds 500 litres. It currently has 350 litres. What percentage of the tank is full?',
        hint: 'Current ÷ Total × 100',
        steps: [
            { prompt: 'What is 350 ÷ 500 × 100?', answer: 70 },
        ],
        finalAnswer: 70,
        barLabel: 'Tank filled',
    },
    {
        story: 'In a garden, 12 out of 40 flowers are roses. What percentage of the flowers are roses?',
        hint: 'Roses ÷ Total flowers × 100',
        steps: [
            { prompt: 'What is 12 ÷ 40 × 100?', answer: 30 },
        ],
        finalAnswer: 30,
        barLabel: 'Roses in garden',
    },
    {
        story: 'A book has 200 pages. You have read 90 pages. What percentage have you read?',
        hint: 'Pages read ÷ Total pages × 100',
        steps: [
            { prompt: 'What is 90 ÷ 200 × 100?', answer: 45 },
        ],
        finalAnswer: 45,
        barLabel: 'Book read',
    },
    {
        story: 'A phone battery was at 100%. After using it, the battery is at 35%. What percentage of battery was used?',
        hint: '100% − remaining% = used%',
        steps: [
            { prompt: 'What is 100 − 35?', answer: 65 },
        ],
        finalAnswer: 65,
        barLabel: 'Battery used',
    },
    {
        story: 'A football team won 7 out of 10 matches. What is their win percentage?',
        hint: 'Wins ÷ Total × 100',
        steps: [
            { prompt: 'What is 7 ÷ 10 × 100?', answer: 70 },
        ],
        finalAnswer: 70,
        barLabel: 'Matches won',
    },
    {
        story: 'There are 50 candies in a jar. 10 are red, 15 are blue, and the rest are green. What percentage are green?',
        hint: 'First find how many are green, then divide by total × 100.',
        steps: [
            { prompt: 'How many green candies are there? (50 − 10 − 15)', answer: 25 },
            { prompt: 'What is 25 ÷ 50 × 100?', answer: 50 },
        ],
        finalAnswer: 50,
        barLabel: 'Green candies',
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

/* ---------- Component ---------- */
export default function PercentageBuilder() {
    const [problemIndex, setProblemIndex] = useState(0);
    const problem = PROBLEMS[problemIndex];
    const [state, dispatch] = useReducer(reducer, problem, init);

    const nextProblem = useCallback(() => {
        const idx = (problemIndex + 1) % PROBLEMS.length;
        setProblemIndex(idx);
        dispatch({ type: 'RESET', problem: PROBLEMS[idx] });
    }, [problemIndex]);

    const barPercent = state.done ? problem.finalAnswer : 0;

    return (
        <div className="percentage-builder">
            <ProblemDisplay
                title="Percentage — Word Problem"
                problemText={problem.story}
                instruction={
                    state.done
                        ? `Done! The answer is ${problem.finalAnswer}%.`
                        : `Step ${state.currentStep + 1} of ${problem.steps.length}: ${problem.steps[state.currentStep].prompt}`
                }
            />

            {/* Hint */}
            <div className="percent-hint">
                <span className="percent-hint__label">Hint:</span> {problem.hint}
            </div>

            {/* Visual percentage bar */}
            <div className="percent-bar-container">
                <p className="percent-bar-label">
                    {problem.barLabel}: {barPercent}%
                </p>
                <div className="percent-bar">
                    <div
                        className="percent-bar__fill"
                        style={{ width: `${barPercent}%` }}
                    >
                        {barPercent > 8 ? `${barPercent}%` : ''}
                    </div>
                </div>
                <div className="percent-bar__marks">
                    <span className="percent-bar__mark">0%</span>
                    <span className="percent-bar__mark">25%</span>
                    <span className="percent-bar__mark">50%</span>
                    <span className="percent-bar__mark">75%</span>
                    <span className="percent-bar__mark">100%</span>
                </div>
            </div>

            {/* Step-by-step solving */}
            <div className="balance-steps">
                {problem.steps.map((step, i) => {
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
                                        id={`percent-input-${i}`}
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
                                        id={`percent-check-${i}`}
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
                    id="percent-next-btn"
                    className="btn btn--secondary"
                    onClick={nextProblem}
                >
                    Next Problem
                </button>
            </div>
        </div>
    );
}

import React from 'react';

export default function LandingPage({ onStart }) {
    return (
        <div className="landing">
            {/* Hero Section */}
            <section className="hero">
                <span className="hero__badge">Grade 5–6 Math · Visual Learning</span>
                <h1 className="hero__title">
                    Learn Math<br />
                    <span className="hero__title-accent">Visually</span>
                </h1>
                <p className="hero__subtitle">
                    A calm, structured math learning tool designed for spatial reasoning
                    and structured thinking. Build fractions, balance equations, explore areas,
                    ratios, and percentages — one step at a time.
                </p>
                <button className="hero__cta" id="start-learning-btn" onClick={onStart}>
                    Start Learning →
                </button>
            </section>

            {/* Features Section */}
            <section className="features">
                <div className="features__header">
                    <p className="features__label">Learning Activities</p>
                    <h2 className="features__title">Five ways to explore math visually</h2>
                </div>
                <div className="features__grid">
                    <div className="feature-card">
                        <div className="feature-card__icon feature-card__icon--teal" aria-hidden="true">▬</div>
                        <h3 className="feature-card__title">Fraction Bar Builder</h3>
                        <p className="feature-card__desc">
                            Shade rectangular bars to add and subtract fractions. See what 3/4 + 1/4 really
                            looks like. Supports different denominators with LCM conversion.
                        </p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-card__icon feature-card__icon--lavender" aria-hidden="true">⚖</div>
                        <h3 className="feature-card__title">Algebra Balance Scale</h3>
                        <p className="feature-card__desc">
                            Solve equations like 2x + 3 = 11 by removing and dividing blocks step-by-step.
                            Watch the visual equation update as you work.
                        </p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-card__icon feature-card__icon--coral" aria-hidden="true">▦</div>
                        <h3 className="feature-card__title">Area Builder</h3>
                        <p className="feature-card__desc">
                            Construct rectangles on a grid by choosing rows and columns. Count the tiles to
                            discover the area formula.
                        </p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-card__icon feature-card__icon--green" aria-hidden="true">▩</div>
                        <h3 className="feature-card__title">Ratio Grid</h3>
                        <p className="feature-card__desc">
                            Color blocks two colors to represent ratios like 2:3.
                            Build visual understanding of proportional relationships.
                        </p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-card__icon feature-card__icon--gold" aria-hidden="true">%</div>
                        <h3 className="feature-card__title">Percentage Builder</h3>
                        <p className="feature-card__desc">
                            Shade a 10×10 grid and a percentage bar to visualize what 40% or 75% really means.
                            Convert between fractions and percentages.
                        </p>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section className="about">
                <div className="about__inner">
                    <h2 className="about__title">Designed for focused learning</h2>
                    <p className="about__text">
                        Visual Math Builder is designed with clarity and calm in mind.
                        Every interaction is step-by-step, every layout is clean, and every color
                        is chosen to be easy on the eyes. No timers, no scores, no pressure —
                        just learning at your own pace.
                    </p>
                    <div className="about__tags">
                        <span className="about__tag">No timers</span>
                        <span className="about__tag">No scores</span>
                        <span className="about__tag">Step-by-step</span>
                        <span className="about__tag">Visual learning</span>
                        <span className="about__tag">Calm design</span>
                        <span className="about__tag">Grade 5–6</span>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                Visual Math Builder · Built for focused math learning
            </footer>
        </div>
    );
}

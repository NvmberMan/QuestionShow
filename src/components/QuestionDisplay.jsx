
import React, { useState, useEffect, useRef } from 'react';

const QuestionDisplay = ({ questions, mode, allowHistory, onEdit }) => {
    // Global state for history navigation
    const [history, setHistory] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(-1);

    // State for unique mode
    const [remainingIndices, setRemainingIndices] = useState([]);

    // UI State
    const [showAnswer, setShowAnswer] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const [isFinished, setIsFinished] = useState(false);

    // Use refs to access latest state in timeouts/callbacks without dependency loops
    const historyRef = useRef([]);
    const remainingRef = useRef([]);

    useEffect(() => {
        // Initial Setup
        let initialRemaining = [];
        if (mode === 'unique') {
            initialRemaining = Array.from({ length: questions.length }, (_, i) => i);
            setRemainingIndices(initialRemaining);
            remainingRef.current = initialRemaining;
        }

        // Pick first question
        pickNewQuestion(initialRemaining);
    }, []);

    // Helper to get random index based on mode
    const pickNewQuestion = (currentRemaining) => {
        setIsAnimating(true);
        setShowAnswer(false);

        setTimeout(() => {
            let nextQIndex;

            if (mode === 'unique') {
                const available = currentRemaining || remainingRef.current;

                if (available.length === 0) {
                    setIsFinished(true);
                    setIsAnimating(false);
                    return;
                }

                const randomIdx = Math.floor(Math.random() * available.length);
                nextQIndex = available[randomIdx];

                // Remove from remaining
                const newRemaining = [...available];
                newRemaining.splice(randomIdx, 1);
                setRemainingIndices(newRemaining);
                remainingRef.current = newRemaining;

            } else {
                // Infinite mode
                nextQIndex = Math.floor(Math.random() * questions.length);
            }

            const nextQ = questions[nextQIndex];

            // Add to history
            const newHistory = [...historyRef.current, nextQ];
            setHistory(newHistory);
            historyRef.current = newHistory;
            setCurrentIndex(newHistory.length - 1);

            setIsAnimating(false);
        }, 300);
    };

    const traverseHistory = (direction) => {
        const newIndex = currentIndex + direction;

        if (newIndex >= 0 && newIndex < history.length) {
            setIsAnimating(true);
            setShowAnswer(false);

            setTimeout(() => {
                setCurrentIndex(newIndex);
                setIsAnimating(false);
            }, 300);
        }
    };

    const handleNext = () => {
        if (currentIndex < history.length - 1) {
            traverseHistory(1);
        } else {
            pickNewQuestion();
        }
    };

    const handlePrev = () => {
        traverseHistory(-1);
    };

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isFinished || isAnimating) return;
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            if (e.key === 'ArrowRight') {
                handleNext();
            } else if (e.key === 'ArrowLeft') {
                if (allowHistory && currentIndex > 0) {
                    handlePrev();
                }
            } else if (e.key === ' ' || e.key === 'Enter') {
                const currQ = history[currentIndex];
                if (currQ && currQ.a) {
                    e.preventDefault(); // Prevent scrolling on Space
                    setShowAnswer((prev) => !prev);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, isFinished, isAnimating, allowHistory, history]);

    // Render Logic
    if (isFinished) {
        return (
            <div className="display-container fade-in">
                <div className="question-card">
                    <h2 className="question-text" style={{ color: '#42d392' }}>All Questions Completed! 🎉</h2>
                    <p style={{ marginTop: '1rem', color: '#888' }}>You've gone through all {questions.length} questions.</p>
                </div>
                <div className="controls">
                    <button className="btn secondary-btn" onClick={onEdit}>Back to Menu</button>
                    <button className="btn primary-btn" onClick={() => window.location.reload()}>Restart</button>
                </div>
            </div>
        );
    }

    const currentQuestion = history[currentIndex];
    if (!currentQuestion) return null; // Loading state

    return (
        <div className="display-container fade-in">
            {mode === 'unique' && (
                <div className="progress-indicator" style={{ marginBottom: '1rem', color: '#666', fontSize: '0.9rem' }}>
                    Question {questions.length - remainingIndices.length} of {questions.length}
                </div>
            )}

            <div className={`question-card ${isAnimating ? 'blur-out' : 'blur-in'}`}>
                <h2 className="question-text">{currentQuestion.q}</h2>
                {showAnswer && currentQuestion.a && (
                    <div className="answer-text fade-in">
                        <hr className="divider" />
                        <p style={{ whiteSpace: 'pre-wrap', textAlign: 'left' }}>{currentQuestion.a}</p>
                    </div>
                )}
            </div>

            <div className="controls">
                <button className="btn secondary-btn" onClick={onEdit}>
                    Edit List
                </button>

                {allowHistory && (
                    <button
                        className="btn secondary-btn"
                        onClick={handlePrev}
                        disabled={currentIndex <= 0 || isAnimating}
                        style={{ opacity: currentIndex <= 0 ? 0.5 : 1 }}
                    >
                        Previous
                    </button>
                )}

                {currentQuestion.a && (
                    <button className="btn secondary-btn" onClick={() => setShowAnswer(!showAnswer)}>
                        {showAnswer ? 'Hide Answer' : 'Show Answer'}
                    </button>
                )}

                <button className="btn primary-btn" onClick={handleNext} disabled={isAnimating}>
                    {currentIndex < history.length - 1 ? 'Go Forward' : 'Next Question'}
                </button>
            </div>
        </div>
    );
};

export default QuestionDisplay;


import React, { useState } from 'react';

const QuestionInput = ({ onStart }) => {
  const [inputText, setInputText] = useState('');
  const [mode, setMode] = useState('unique'); // 'unique' or 'infinite'
  const [allowHistory, setAllowHistory] = useState(true);

  const handleStart = () => {
    const questions = inputText
      .split(/\n\s*\n/) // Split by double newlines (blocks)
      .map((block) => {
        const lines = block.trim().split('\n');
        if (lines.length === 0) return null;

        const q = lines[0].trim();
        const a = lines.slice(1).join('\n').trim(); // Join rest as answer

        return { q, a: a.length > 0 ? a : null };
      })
      .filter((item) => item && item.q.length > 0);

    if (questions.length > 0) {
      onStart(questions, { mode, allowHistory });
    } else {
      alert("Please enter at least one question.");
    }
  };

  return (
    <div className="input-container fade-in">
      <h1 className="title">Memory Trainer</h1>
      <p className="subtitle">Paste your list below. Separate questions with an empty line.</p>

      <div className="options-container">
        <label className="option-label">
          <span>Mode:</span>
          <select value={mode} onChange={(e) => setMode(e.target.value)} className="select-input">
            <option value="unique">Random (Unique - Go through all)</option>
            <option value="infinite">Random (Allow Duplicates)</option>
          </select>
        </label>

        <label className="option-label checkbox-label">
          <input
            type="checkbox"
            checked={allowHistory}
            onChange={(e) => setAllowHistory(e.target.checked)}
          />
          <span>Enable Previous Button</span>
        </label>
      </div>

      <textarea
        className="question-input"
        placeholder={`Jenis Baseline
- Functional Baseline
- Design Baseline

Version
- Major
- Minor`}
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />
      <button className="btn primary-btn" onClick={handleStart}>
        Start Training
      </button>
    </div>
  );
};

export default QuestionInput;

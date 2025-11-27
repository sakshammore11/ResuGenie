import React, { useState } from 'react';
import './AIEnhancer.css';

const AIEnhancer = ({ value, onEnhance, context, placeholder, multiline = false }) => {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [suggestion, setSuggestion] = useState('');

  const handleEnhance = async () => {
    if (!value || value.trim().length === 0) {
      alert('Please enter some text first');
      return;
    }

    setIsEnhancing(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5001/api/ai/enhance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          input: value,
          context: context,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setSuggestion(data.enhanced);
        setShowSuggestion(true);
      } else {
        alert('Failed to enhance content. Please try again.');
      }
    } catch (error) {
      console.error('Enhancement error:', error);
      alert('Failed to enhance content. Please check your connection.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleAccept = () => {
    onEnhance(suggestion);
    setShowSuggestion(false);
    setSuggestion('');
  };

  const handleReject = () => {
    setShowSuggestion(false);
    setSuggestion('');
  };

  return (
    <div className="ai-enhancer-wrapper">
      <div className="ai-input-group">
        {multiline ? (
          <textarea
            value={value}
            onChange={(e) => onEnhance(e.target.value)}
            placeholder={placeholder}
            className="form-input ai-textarea"
            rows={4}
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => onEnhance(e.target.value)}
            placeholder={placeholder}
            className="form-input"
          />
        )}
        <button
          type="button"
          onClick={handleEnhance}
          disabled={isEnhancing || !value}
          className="ai-enhance-btn"
          title="Enhance with AI"
        >
          {isEnhancing ? (
            <>
              <span className="spinner"></span>
              Enhancing...
            </>
          ) : (
            <>
              ✨ Enhance with AI
            </>
          )}
        </button>
      </div>

      {showSuggestion && (
        <div className="ai-suggestion-box">
          <div className="ai-suggestion-header">
            <span className="ai-badge">✨ AI Suggestion</span>
          </div>
          <div className="ai-suggestion-content">
            {suggestion.split('\n').map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
          <div className="ai-suggestion-actions">
            <button
              type="button"
              onClick={handleAccept}
              className="btn-accept"
            >
              ✓ Accept
            </button>
            <button
              type="button"
              onClick={handleReject}
              className="btn-reject"
            >
              ✗ Reject
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIEnhancer;

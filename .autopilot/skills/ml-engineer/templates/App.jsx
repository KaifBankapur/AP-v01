/**
 * ML App Frontend - React Template
 * Works with any ML backend (classification, generation, recommendations, detection)
 */

import React, { useState, useCallback, useRef } from 'react';
import axios from 'axios';
import './App.css';

// Configuration
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// App types
const APP_TYPES = {
  CLASSIFICATION: 'classification',
  GENERATION: 'generation',
  RECOMMENDATION: 'recommendation',
  DETECTION: 'detection',
};

function App() {
  const [appType, setAppType] = useState(APP_TYPES.CLASSIFICATION);
  const [input, setInput] = useState('');
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const fileInputRef = useRef(null);

  // Handle text input
  const handleTextSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setError(null);

    try {
      let response;

      switch (appType) {
        case APP_TYPES.CLASSIFICATION:
          response = await axios.post(`${API_URL}/predict`, { text: input });
          break;
        case APP_TYPES.GENERATION:
          response = await axios.post(`${API_URL}/generate`, { prompt: input });
          break;
        case APP_TYPES.RECOMMENDATION:
          response = await axios.post(`${API_URL}/recommend`, { query: input });
          break;
        default:
          throw new Error('Invalid app type for text input');
      }

      setResult(response.data);
      setHistory(prev => [...prev, { input, result: response.data, type: appType }]);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle file upload
  const handleFileSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      let response;

      switch (appType) {
        case APP_TYPES.CLASSIFICATION:
        case APP_TYPES.DETECTION:
          response = await axios.post(`${API_URL}/detect`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          break;
        default:
          throw new Error('Invalid app type for file input');
      }

      setResult(response.data);
      setHistory(prev => [...prev, { input: file.name, result: response.data, type: appType }]);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setInput(selectedFile.name);
    }
  };

  // Render result based on app type
  const renderResult = () => {
    if (!result) return null;

    switch (appType) {
      case APP_TYPES.CLASSIFICATION:
        return (
          <div className="result-card">
            <h3>Classification Result</h3>
            <div className="prediction">
              <span className="label">Prediction:</span>
              <span className="value">{result.prediction}</span>
            </div>
            <div className="confidence">
              <span className="label">Confidence:</span>
              <span className="value">{(result.confidence * 100).toFixed(2)}%</span>
            </div>
            {result.all_predictions && (
              <div className="all-predictions">
                <h4>All Predictions:</h4>
                <ul>
                  {result.all_predictions.map((pred, idx) => (
                    <li key={idx}>
                      {pred.class}: {(pred.confidence * 100).toFixed(2)}%
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );

      case APP_TYPES.GENERATION:
        return (
          <div className="result-card">
            <h3>Generated Text</h3>
            <div className="generated-text">
              <pre>{result.generated_text}</pre>
            </div>
            <div className="meta">
              <span>Tokens generated: {result.tokens_generated}</span>
            </div>
          </div>
        );

      case APP_TYPES.RECOMMENDATION:
        return (
          <div className="result-card">
            <h3>Recommendations</h3>
            <div className="recommendations">
              {result.recommendations.map((rec, idx) => (
                <div key={idx} className="recommendation-item">
                  <h4>{rec.title}</h4>
                  <p>{rec.description}</p>
                  <div className="score">
                    Score: {(rec.score * 100).toFixed(2)}%
                  </div>
                  <div className="category">Category: {rec.category}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case APP_TYPES.DETECTION:
        return (
          <div className="result-card">
            <h3>Detection Results</h3>
            <div className="detection-stats">
              <span>Detected: {result.num_detections} objects</span>
              <span>Image: {result.image_width}x{result.image_height}</span>
            </div>
            <div className="detections">
              {result.detections.map((det, idx) => (
                <div key={idx} className="detection-item">
                  <span className="class-name">{det.class_name}</span>
                  <span className="confidence">
                    {(det.confidence * 100).toFixed(2)}%
                  </span>
                  <span className="bbox">
                    [{det.bbox.map(b => b.toFixed(1)).join(', ')}]
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return <pre>{JSON.stringify(result, null, 2)}</pre>;
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>ML Application</h1>
        <div className="app-type-selector">
          {Object.values(APP_TYPES).map(type => (
            <button
              key={type}
              className={`type-button ${appType === type ? 'active' : ''}`}
              onClick={() => {
                setAppType(type);
                setResult(null);
                setError(null);
              }}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </header>

      <main className="App-main">
        {/* Text Input Form */}
        <form onSubmit={handleTextSubmit} className="input-form">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              appType === APP_TYPES.CLASSIFICATION
                ? 'Enter text to classify...'
                : appType === APP_TYPES.GENERATION
                ? 'Enter prompt for text generation...'
                : appType === APP_TYPES.RECOMMENDATION
                ? 'Enter search query...'
                : 'Enter text...'
            }
            rows={5}
          />
          <button type="submit" disabled={loading || !input.trim()}>
            {loading ? 'Processing...' : 'Submit'}
          </button>
        </form>

        {/* File Upload Form */}
        {(appType === APP_TYPES.CLASSIFICATION || appType === APP_TYPES.DETECTION) && (
          <form onSubmit={handleFileSubmit} className="file-form">
            <div className="file-input-wrapper">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*,audio/*,video/*"
                style={{ display: 'none' }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="file-button"
              >
                {file ? file.name : 'Choose File'}
              </button>
            </div>
            <button type="submit" disabled={loading || !file}>
              {loading ? 'Processing...' : 'Upload & Analyze'}
            </button>
          </form>
        )}

        {/* Error Display */}
        {error && (
          <div className="error-card">
            <h3>Error</h3>
            <p>{error}</p>
            <button onClick={() => setError(null)}>Dismiss</button>
          </div>
        )}

        {/* Result Display */}
        {renderResult()}

        {/* History */}
        {history.length > 0 && (
          <div className="history">
            <h3>History</h3>
            <div className="history-list">
              {history.slice(-5).reverse().map((item, idx) => (
                <div key={idx} className="history-item">
                  <div className="history-input">
                    <strong>{item.type}:</strong> {item.input}
                  </div>
                  <div className="history-result">
                    {item.type === APP_TYPES.CLASSIFICATION && (
                      <span>{item.result.prediction} ({(item.result.confidence * 100).toFixed(1)}%)</span>
                    )}
                    {item.type === APP_TYPES.GENERATION && (
                      <span>{item.result.generated_text.substring(0, 50)}...</span>
                    )}
                    {item.type === APP_TYPES.RECOMMENDATION && (
                      <span>{item.result.recommendations.length} recommendations</span>
                    )}
                    {item.type === APP_TYPES.DETECTION && (
                      <span>{item.result.num_detections} objects detected</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="App-footer">
        <p>
          API Status:{' '}
          <a href={`${API_URL}/health`} target="_blank" rel="noopener noreferrer">
            Check Health
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;

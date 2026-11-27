import React, { useState, useEffect } from 'react';
import { CheckCircle2, Globe2, RefreshCw, Server, Smartphone, Wifi, X, AlertCircle } from 'lucide-react';
import {
  getApiBaseUrl,
  isNativeMobileApp,
  normalizeApiBaseUrl,
  setApiBaseUrl,
  testBackendConnection,
} from '../services/apiConfig.js';

export default function MobileServerModal({ isOpen, onClose, onSaved }) {
  const [serverInput, setServerInput] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const isNative = isNativeMobileApp();

  useEffect(() => {
    if (isOpen) {
      setServerInput(getApiBaseUrl() || (isNative ? 'http://10.0.2.2:5050' : ''));
      setTestResult(null);
    }
  }, [isOpen, isNative]);

  if (!isOpen) return null;

  const handleTest = async (urlToTest = serverInput) => {
    setTesting(true);
    setTestResult(null);
    const result = await testBackendConnection(urlToTest);
    setTestResult(result);
    setTesting(false);
    return result;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const cleaned = normalizeApiBaseUrl(serverInput);
    setApiBaseUrl(cleaned);
    if (cleaned) {
      const check = await handleTest(cleaned);
      if (check.ok) {
        onSaved?.(cleaned);
        setTimeout(() => onClose(), 550);
      } else {
        onSaved?.(cleaned);
      }
    } else {
      onSaved?.('');
      onClose();
    }
  };

  const applyPreset = (presetUrl) => {
    setServerInput(presetUrl);
    setTestResult(null);
  };

  return (
    <div className="modal-backdrop mobile-server-backdrop" onClick={onClose}>
      <div className="mobile-server-modal" onClick={(e) => e.stopPropagation()}>
        <div className="mobile-server-header">
          <div className="mobile-server-title-wrap">
            <span className="mobile-server-icon">
              <Smartphone size={18} />
            </span>
            <div>
              <h3>Mobile Backend Connection</h3>
              <p>Connect your Android app to the GenGov AI Express API</p>
            </div>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form className="mobile-server-body" onSubmit={handleSave}>
          <div className="mobile-server-info-box">
            <Wifi size={15} />
            <span>
              When running on a <strong>physical Android phone</strong> over Wi-Fi, enter the{' '}
              <code>Mobile LAN API URL</code> printed in your backend terminal (e.g.{' '}
              <code>http://192.168.1.10:5050</code>) or your deployed HTTPS backend URL.
            </span>
          </div>

          <label htmlFor="mobile-api-url-input" className="mobile-server-label">
            <Server size={14} /> Backend API Server URL
          </label>
          <input
            id="mobile-api-url-input"
            type="url"
            className="mobile-server-input"
            value={serverInput}
            onChange={(e) => setServerInput(e.target.value)}
            placeholder="http://192.168.1.10:5050"
          />

          <div className="mobile-server-presets">
            <span className="preset-label">Quick Presets:</span>
            {import.meta.env?.VITE_API_BASE_URL && (
              <button
                type="button"
                className="preset-chip active-preset"
                style={{ background: '#1e40af', color: '#ffffff', borderColor: '#1e40af' }}
                onClick={() => applyPreset(import.meta.env.VITE_API_BASE_URL)}
              >
                Vercel Cloud Production
              </button>
            )}
            <button
              type="button"
              className="preset-chip"
              onClick={() => applyPreset('http://127.0.0.1:5050')}
            >
              USB ADB Reverse (127.0.0.1:5050)
            </button>
            <button
              type="button"
              className="preset-chip"
              onClick={() => applyPreset('http://10.246.190.179:5050')}
            >
              PC Wi-Fi (10.246.190.179:5050)
            </button>
            <button
              type="button"
              className="preset-chip"
              onClick={() => applyPreset('http://10.0.2.2:5050')}
            >
              Android Emulator (10.0.2.2:5050)
            </button>
            {!isNative && (
              <button
                type="button"
                className="preset-chip"
                onClick={() => applyPreset('')}
              >
                Web Proxy Default (/api)
              </button>
            )}
          </div>

          {testResult && (
            <div className={`mobile-server-status ${testResult.ok ? 'ok' : 'fail'}`}>
              {testResult.ok ? (
                <>
                  <CheckCircle2 size={16} />
                  <div>
                    <strong>Connected to {testResult.data?.service || 'GenGov API'}</strong>
                    <small>{testResult.data?.database || 'Supabase PostgreSQL'} ready</small>
                  </div>
                </>
              ) : (
                <>
                  <AlertCircle size={16} />
                  <div>
                    <strong>Could not reach server</strong>
                    <small>{testResult.error}</small>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="mobile-server-actions">
            <button
              type="button"
              className="test-conn-btn"
              onClick={() => handleTest(serverInput)}
              disabled={testing}
            >
              <RefreshCw size={14} className={testing ? 'spin-icon' : ''} />
              <span>{testing ? 'Testing...' : 'Test Connection'}</span>
            </button>

            <button type="submit" className="save-conn-btn">
              <Globe2 size={14} />
              <span>Save & Apply</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


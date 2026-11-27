import React, { useState, useEffect, useRef } from 'react';
import { Camera, RefreshCw, Upload, X, Check, AlertCircle, Sparkles, HelpCircle } from 'lucide-react';

export default function CameraScanner({ isOpen, onClose, onAnalyze, language = 'en' }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [facingMode, setFacingMode] = useState('environment'); // 'environment' (back) or 'user' (front)
  const [hasCamera, setHasCamera] = useState(true);
  const [cameraError, setCameraError] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [userQuestion, setUserQuestion] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  const sampleQuestions = {
    en: [
      'Where do I sign on this form?',
      'Which documents must I attach with this form?',
      'How to fill the applicant details correctly?',
      'Is this the right form for address update?',
    ],
    hi: [
      'इस फॉर्म पर मुझे कहां हस्ताक्षर करने हैं?',
      'इसके साथ कौन से दस्तावेज लगाने होंगे?',
      'आवेदक का विवरण कैसे भरें?',
    ],
    kn: [
      'ಈ ಫಾರ್ಮ್‌ನಲ್ಲಿ ನಾನು ಎಲ್ಲಿ ಸಹಿ ಮಾಡಬೇಕು?',
      'ಯಾವ ದಾಖಲೆಗಳನ್ನು ಲಗತ್ತಿಸಬೇಕು?',
    ],
  };

  const questions = sampleQuestions[language] || sampleQuestions.en;

  // Initialize or switch camera
  useEffect(() => {
    if (!isOpen || capturedImage) return;

    let isMounted = true;

    async function startCamera() {
      setCameraError(null);
      stopCamera();

      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Camera access is not supported by your browser.');
        }

        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: facingMode },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch (e) {
          // Fallback to any available video stream
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        if (isMounted) {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
          setHasCamera(true);
        }
      } catch (err) {
        console.warn('Camera start error:', err);
        if (isMounted) {
          setHasCamera(false);
          setCameraError(err.message || 'Unable to access camera. Please allow camera permissions or upload an image.');
        }
      }
    }

    startCamera();

    return () => {
      isMounted = false;
      stopCamera();
    };
  }, [isOpen, facingMode, capturedImage]);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  function handleSwitchCamera() {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  }

  function handleCapture() {
    if (!videoRef.current) return;
    const video = videoRef.current;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const base64Data = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedImage(base64Data);
    stopCamera();
  }

  function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setCapturedImage(event.target.result);
      stopCamera();
    };
    reader.readAsDataURL(file);
  }

  function handleRetake() {
    setCapturedImage(null);
  }

  async function handleConfirmAnalyze() {
    if (!capturedImage) return;
    setAnalyzing(true);
    try {
      await onAnalyze({
        imageBase64: capturedImage,
        question: userQuestion.trim() || 'Please inspect this government form or document and explain how to complete it properly.',
      });
      onClose();
    } catch (err) {
      console.error('Analysis error:', err);
    } finally {
      setAnalyzing(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="camera-modal-backdrop" onClick={onClose}>
      <div className="camera-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="camera-modal-header">
          <div className="camera-title-group">
            <span className="camera-badge"><Sparkles size={16} /> Live Form & Document Vision</span>
            <h3>Scan Government Form / Document</h3>
          </div>
          <button className="icon-btn camera-close-btn" onClick={onClose} aria-label="Close scanner">
            <X size={20} />
          </button>
        </div>

        <div className="camera-viewport-container">
          {!capturedImage ? (
            hasCamera ? (
              <div className="camera-viewfinder">
                <video ref={videoRef} playsInline autoPlay muted className="camera-video-stream" />
                <div className="viewfinder-overlay">
                  <div className="corner corner-tl" />
                  <div className="corner corner-tr" />
                  <div className="corner corner-bl" />
                  <div className="corner corner-br" />
                  <div className="viewfinder-instruction">
                    Align PAN 49A, Aadhaar slip, Challan, or Certificate inside frame
                  </div>
                </div>
              </div>
            ) : (
              <div className="camera-fallback-box">
                <AlertCircle size={36} style={{ color: '#e97563' }} />
                <p>Camera not available: {cameraError}</p>
                <label className="camera-upload-label">
                  <Upload size={16} /> Choose document photo / scan
                  <input type="file" accept="image/*" onChange={handleFileUpload} />
                </label>
              </div>
            )
          ) : (
            <div className="camera-preview-box">
              <img src={capturedImage} alt="Captured government document" className="captured-preview-img" />
              <button className="retake-btn" onClick={handleRetake}>
                <RefreshCw size={14} /> Retake Photo
              </button>
            </div>
          )}
        </div>

        {/* Question & Guidance Bar */}
        <div className="camera-controls-panel">
          <div className="camera-question-box">
            <input
              type="text"
              placeholder="What would you like to know about this form? (e.g. Where to sign?)"
              value={userQuestion}
              onChange={(e) => setUserQuestion(e.target.value)}
              className="camera-question-input"
            />
          </div>

          <div className="camera-chips-row">
            {questions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                className={`camera-chip ${userQuestion === q ? 'active' : ''}`}
                onClick={() => setUserQuestion(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <div className="camera-action-buttons">
            {!capturedImage ? (
              <>
                <label className="icon-btn camera-sub-btn" title="Upload from gallery / files">
                  <Upload size={18} />
                  <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
                </label>

                {hasCamera && (
                  <button
                    type="button"
                    className="icon-btn camera-sub-btn"
                    onClick={handleSwitchCamera}
                    title="Switch camera"
                  >
                    <RefreshCw size={18} />
                  </button>
                )}

                <button
                  type="button"
                  className="camera-capture-trigger-btn"
                  onClick={handleCapture}
                  disabled={!hasCamera}
                >
                  <Camera size={20} />
                  <span>Capture Document</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                className="camera-analyze-confirm-btn"
                onClick={handleConfirmAnalyze}
                disabled={analyzing}
              >
                {analyzing ? (
                  <>
                    <span className="camera-btn-spinner" />
                    <span>Analyzing with Gemini Vision...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    <span>Inspect Form & Guide Me</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


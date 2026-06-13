import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { uploadPlan, createOrder } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  FiUploadCloud, FiFile, FiX, FiCheckCircle,
  FiAlertTriangle, FiAlertCircle, FiShoppingCart
} from 'react-icons/fi';
import './UserDashboard.css';

const availStatus = (wood, requiredQty) => {
  if (!wood.inStock) return { label: 'Not in Stock', cls: 'avail-none', icon: <FiAlertCircle /> };
  if (wood.isSufficient) return { label: `✅ ${wood.quantity} available`, cls: 'avail-sufficient', icon: <FiCheckCircle /> };
  return { label: `⚠️ Only ${wood.quantity} available`, cls: 'avail-partial', icon: <FiAlertTriangle /> };
};

export default function UserDashboard() {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderDone, setOrderDone] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) setFile(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'application/pdf': [] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!length || !width) { toast.error('Please enter length and width'); return; }
    if (!file) { toast.error('Please upload a plan file'); return; }

    setLoading(true);
    setResults(null);
    setOrderDone(false);

    const formData = new FormData();
    formData.append('planFile', file);
    formData.append('length', length);
    formData.append('width', width);

    try {
      const res = await uploadPlan(formData);
      setResults(res.data);
      toast.success('Wood requirements calculated!');
      window.scrollTo({ top: document.getElementById('results-section')?.offsetTop - 100, behavior: 'smooth' });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Calculation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOrder = async () => {
    if (!results) return;
    setOrderSubmitting(true);
    try {
      await createOrder({
        length: results.length,
        width: results.width,
        planFile: results.planFile,
        calculatedRequirements: results.requirements,
      });
      toast.success('Order submitted successfully! 🎉');
      setOrderDone(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit order');
    } finally {
      setOrderSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="dash-header fade-up">
        <div>
          <h1 className="section-title">Upload Your Roof Plan</h1>
          <p className="section-subtitle">
            Upload your house plan and enter dimensions to get wood suggestions
          </p>
        </div>
      </div>

      {/* Upload Form */}
      <div className="card upload-card fade-up">
        <form onSubmit={handleSubmit}>
          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`dropzone ${isDragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
            id="plan-dropzone"
          >
            <input {...getInputProps()} />
            {file ? (
              <div className="file-preview">
                <FiFile className="file-icon" />
                <div>
                  <div className="file-name">{file.name}</div>
                  <div className="file-size">{(file.size / 1024).toFixed(1)} KB</div>
                </div>
                <button type="button" className="remove-file" onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                  <FiX />
                </button>
              </div>
            ) : (
              <div className="dropzone-inner">
                <FiUploadCloud className="dz-icon" />
                <p className="dz-text">
                  {isDragActive ? 'Drop your plan here...' : 'Drag & drop your roof plan, or click to browse'}
                </p>
                <p className="dz-hint">Supports JPG, PNG, PDF — Max 10MB</p>
              </div>
            )}
          </div>

          {/* Dimensions */}
          <div className="dims-row">
            <div className="form-group">
              <label className="form-label">Length (meters)</label>
              <input
                id="plan-length"
                type="number"
                className="form-input"
                placeholder="e.g. 12"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                min="1"
                step="0.01"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Width (meters)</label>
              <input
                id="plan-width"
                type="number"
                className="form-input"
                placeholder="e.g. 8"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                min="1"
                step="0.01"
                required
              />
            </div>
          </div>

          <button id="plan-submit" type="submit" className="btn btn-primary btn-lg btn-full" disabled={loading}>
            {loading ? 'Calculating...' : '🔍 Calculate Wood Requirements'}
          </button>
        </form>
      </div>

      {/* Results */}
      {results && (
        <div id="results-section" className="results-section fade-up">
          <div className="results-header">
            <div>
              <h2 className="section-title">📋 Wood Requirements</h2>
              <p className="section-subtitle">
                Based on {results.length}m × {results.width}m plan
              </p>
            </div>
            {!orderDone ? (
              <button
                id="submit-order-btn"
                className="btn btn-primary btn-lg"
                onClick={handleOrder}
                disabled={orderSubmitting}
              >
                <FiShoppingCart />
                {orderSubmitting ? 'Submitting...' : 'Submit Order Request'}
              </button>
            ) : (
              <div className="order-done-badge">
                <FiCheckCircle /> Order Submitted!
              </div>
            )}
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Roof Component</th>
                  <th>Required Qty</th>
                  <th>Wood Options & Availability</th>
                </tr>
              </thead>
              <tbody>
                {results.requirements.map((req, i) => (
                  <tr key={i}>
                    <td>
                      <strong>{req.componentLabel}</strong>
                    </td>
                    <td>
                      <span className="qty-badge">{req.requiredQty} {req.unit}</span>
                    </td>
                    <td>
                      <div className="wood-options">
                        {req.availableWood.map((w, j) => {
                          const s = availStatus(w, req.requiredQty);
                          return (
                            <div key={j} className="wood-option-row">
                              <span className="wood-name">{w.name}</span>
                              <span className={`avail-text ${s.cls}`}>
                                {s.icon} {s.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

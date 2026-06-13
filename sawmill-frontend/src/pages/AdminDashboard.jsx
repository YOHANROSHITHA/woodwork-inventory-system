import { useEffect, useState } from 'react';
import { getAllWoodAdmin, addWood, updateWood, deleteWood } from '../services/api';
import toast from 'react-hot-toast';
import {
  FiPlus, FiEdit2, FiTrash2, FiSave, FiX, FiPackage
} from 'react-icons/fi';
import './AdminDashboard.css';

const EMPTY_FORM = { name: '', availableQuantity: '', unit: 'pieces', pricePerUnit: '', description: '' };

export default function AdminDashboard() {
  const [woods, setWoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchWoods = () => {
    getAllWoodAdmin()
      .then((res) => setWoods(res.data))
      .catch(() => toast.error('Failed to load inventory'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchWoods(); }, []);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleEdit = (wood) => {
    setEditId(wood._id);
    setForm({
      name: wood.name,
      availableQuantity: wood.availableQuantity,
      unit: wood.unit,
      pricePerUnit: wood.pricePerUnit || '',
      description: wood.description || '',
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await updateWood(editId, form);
        toast.success('Wood updated successfully!');
      } else {
        await addWood(form);
        toast.success('Wood type added!');
      }
      handleCancel();
      fetchWoods();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await deleteWood(id);
      toast.success('Wood type removed');
      setWoods((prev) => prev.filter((w) => w._id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleToggleActive = async (wood) => {
    try {
      await updateWood(wood._id, { isActive: !wood.isActive });
      toast.success(`${wood.name} ${!wood.isActive ? 'activated' : 'deactivated'}`);
      fetchWoods();
    } catch {
      toast.error('Update failed');
    }
  };

  if (loading) return (
    <div className="page-wrapper">
      <div className="loading-center"><div className="spinner" /><p>Loading inventory...</p></div>
    </div>
  );

  return (
    <div className="page-wrapper">
      {/* Stats */}
      <div className="admin-header fade-up">
        <div>
          <h1 className="section-title">🪵 Wood Inventory</h1>
          <p className="section-subtitle">Manage sawmill wood stock and availability</p>
        </div>
        <button
          id="add-wood-btn"
          className="btn btn-primary"
          onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY_FORM); }}
        >
          <FiPlus /> Add Wood Type
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid-4 stats-grid fade-up">
        <div className="stat-card card">
          <div className="stat-label">Total Types</div>
          <div className="stat-value">{woods.length}</div>
        </div>
        <div className="stat-card card">
          <div className="stat-label">Active</div>
          <div className="stat-value success">{woods.filter(w => w.isActive).length}</div>
        </div>
        <div className="stat-card card">
          <div className="stat-label">Out of Stock</div>
          <div className="stat-value danger">{woods.filter(w => w.availableQuantity === 0).length}</div>
        </div>
        <div className="stat-card card">
          <div className="stat-label">Total Stock</div>
          <div className="stat-value">{woods.reduce((s, w) => s + w.availableQuantity, 0)} pcs</div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card form-card fade-up">
          <div className="form-card-header">
            <h3>{editId ? '✏️ Edit Wood Type' : '➕ Add New Wood Type'}</h3>
            <button className="btn btn-secondary btn-sm" onClick={handleCancel}><FiX /></button>
          </div>
          <form onSubmit={handleSubmit} className="wood-form">
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Wood Name *</label>
                <input id="wood-name" name="name" type="text" className="form-input"
                  placeholder="e.g. Kempas Wood" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Available Quantity *</label>
                <input id="wood-qty" name="availableQuantity" type="number" className="form-input"
                  placeholder="0" value={form.availableQuantity} onChange={handleChange} min="0" required />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <select id="wood-unit" name="unit" className="form-input" value={form.unit} onChange={handleChange}>
                  <option value="pieces">Pieces</option>
                  <option value="meters">Meters</option>
                  <option value="kg">Kilograms</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price Per Unit (LKR)</label>
                <input id="wood-price" name="pricePerUnit" type="number" className="form-input"
                  placeholder="0" value={form.pricePerUnit} onChange={handleChange} min="0" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description (Optional)</label>
              <input id="wood-desc" name="description" type="text" className="form-input"
                placeholder="Additional notes..." value={form.description} onChange={handleChange} />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>Cancel</button>
              <button id="wood-save-btn" type="submit" className="btn btn-primary" disabled={saving}>
                <FiSave /> {saving ? 'Saving...' : 'Save Wood Type'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Wood Table */}
      <div className="card table-card fade-up">
        {woods.length === 0 ? (
          <div className="empty-state">
            <FiPackage style={{ fontSize: '3rem', color: 'var(--text-muted)', display: 'block', margin: '0 auto 1rem' }} />
            <p>No wood types added yet. Click "Add Wood Type" to get started.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Wood Name</th>
                  <th>Quantity</th>
                  <th>Unit</th>
                  <th>Price/Unit</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {woods.map((wood) => (
                  <tr key={wood._id} className={!wood.isActive ? 'row-inactive' : ''}>
                    <td>
                      <div className="wood-name-cell">
                        <div className="wood-dot" style={{
                          background: wood.availableQuantity > 0 ? 'var(--success)' : 'var(--danger)'
                        }} />
                        <strong>{wood.name}</strong>
                      </div>
                      {wood.description && (
                        <small style={{ color: 'var(--text-muted)' }}>{wood.description}</small>
                      )}
                    </td>
                    <td>
                      <span className={`qty-big ${wood.availableQuantity === 0 ? 'zero' : ''}`}>
                        {wood.availableQuantity}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{wood.unit}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {wood.pricePerUnit ? `LKR ${wood.pricePerUnit}` : '-'}
                    </td>
                    <td>
                      <button
                        className={`badge ${wood.isActive ? 'badge-success' : 'badge-neutral'}`}
                        style={{ cursor: 'pointer', border: 'none' }}
                        onClick={() => handleToggleActive(wood)}
                        title="Click to toggle"
                      >
                        {wood.isActive ? '● Active' : '○ Inactive'}
                      </button>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button
                          id={`edit-wood-${wood._id}`}
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEdit(wood)}
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          id={`delete-wood-${wood._id}`}
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(wood._id, wood.name)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

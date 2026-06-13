import { useEffect, useState } from 'react';
import { getAllOrders, updateOrderStatus } from '../services/api';
import toast from 'react-hot-toast';
import { FiPackage, FiUser, FiCalendar, FiFilter } from 'react-icons/fi';
import './AdminOrders.css';

const STATUS_MAP = {
  pending:   { label: 'Pending',   cls: 'badge-warning' },
  confirmed: { label: 'Confirmed', cls: 'badge-info' },
  fulfilled: { label: 'Fulfilled', cls: 'badge-success' },
  cancelled: { label: 'Cancelled', cls: 'badge-danger' },
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchOrders = () => {
    getAllOrders()
      .then((res) => setOrders(res.data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success('Order status updated');
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  if (loading) return (
    <div className="page-wrapper">
      <div className="loading-center"><div className="spinner" /><p>Loading orders...</p></div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="admin-header fade-up">
        <div>
          <h1 className="section-title"><FiPackage /> All Orders</h1>
          <p className="section-subtitle">Manage and update customer wood requests</p>
        </div>
        <div className="filter-row">
          <FiFilter style={{ color: 'var(--text-muted)' }} />
          {['all', 'pending', 'confirmed', 'fulfilled', 'cancelled'].map((s) => (
            <button
              key={s}
              id={`filter-${s}`}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid-4 stats-grid fade-up">
        {Object.entries(STATUS_MAP).map(([key, val]) => (
          <div key={key} className="stat-card card">
            <div className="stat-label">{val.label}</div>
            <div className={`stat-value`}>
              {orders.filter((o) => o.status === key).length}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state fade-up">
          <FiPackage style={{ fontSize: '3rem', display: 'block', margin: '0 auto 1rem', color: 'var(--text-muted)' }} />
          <p>No orders found for this filter.</p>
        </div>
      ) : (
        <div className="orders-list fade-up">
          {filtered.map((order) => {
            const st = STATUS_MAP[order.status] || STATUS_MAP.pending;
            return (
              <div key={order._id} className="card admin-order-card">
                <div className="aoc-header">
                  <div className="aoc-info">
                    <div className="aoc-title">
                      🏠 {order.length}m × {order.width}m
                    </div>
                    <div className="aoc-user">
                      <FiUser />
                      {order.userId?.name || 'Unknown'} —{' '}
                      <span className="aoc-email">{order.userId?.email}</span>
                    </div>
                    <div className="aoc-date">
                      <FiCalendar />
                      {new Date(order.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'long', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </div>
                  </div>
                  <div className="aoc-status">
                    <span className={`badge ${st.cls}`}>{st.label}</span>
                    <select
                      id={`status-select-${order._id}`}
                      className="form-input status-select"
                      value={order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="fulfilled">Fulfilled</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="table-wrap" style={{ marginTop: '1rem' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Component</th>
                        <th>Required Qty</th>
                        <th>Wood Options</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.calculatedRequirements.map((r, i) => (
                        <tr key={i}>
                          <td>{r.componentLabel}</td>
                          <td><span className="qty-badge">{r.requiredQty} {r.unit}</span></td>
                          <td>
                            {r.woodOptions.map((w, j) => (
                              <span key={j} className="badge badge-neutral" style={{ marginRight: '0.3rem' }}>{w}</span>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

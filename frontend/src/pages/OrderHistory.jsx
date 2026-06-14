import { useEffect, useState } from 'react';
import { getMyOrders } from '../services/api';
import toast from 'react-hot-toast';
import { FiPackage, FiCalendar, FiHome } from 'react-icons/fi';
import './OrderHistory.css';

const STATUS_MAP = {
  pending:   { label: 'Pending',   cls: 'badge-warning' },
  confirmed: { label: 'Confirmed', cls: 'badge-info' },
  fulfilled: { label: 'Fulfilled', cls: 'badge-success' },
  cancelled: { label: 'Cancelled', cls: 'badge-danger' },
};

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders()
      .then((res) => setOrders(res.data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="page-wrapper">
      <div className="loading-center"><div className="spinner" /><p>Loading your orders...</p></div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="dash-header fade-up">
        <div>
          <h1 className="section-title"><FiPackage /> My Orders</h1>
          <p className="section-subtitle">Track your wood request submissions</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="card empty-state fade-up">
          <FiPackage style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3 style={{ marginBottom: '0.5rem' }}>No orders yet</h3>
          <p>Upload a plan and submit your first wood request.</p>
        </div>
      ) : (
        <div className="orders-list fade-up">
          {orders.map((order) => {
            const st = STATUS_MAP[order.status] || STATUS_MAP.pending;
            return (
              <div key={order._id} className="card order-card">
                <div className="order-card-header">
                  <div className="order-meta">
                    <FiHome />
                    <span>{order.length}m × {order.width}m Plan</span>
                  </div>
                  <span className={`badge ${st.cls}`}>{st.label}</span>
                </div>
                <div className="order-date">
                  <FiCalendar />
                  {new Date(order.createdAt).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'long', year: 'numeric'
                  })}
                </div>
                <div className="table-wrap order-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Component</th>
                        <th>Required</th>
                        <th>Wood Options</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.calculatedRequirements.map((r, i) => (
                        <tr key={i}>
                          <td>{r.componentLabel}</td>
                          <td>
                            <span className="qty-badge">{r.requiredQty} {r.unit}</span>
                          </td>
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

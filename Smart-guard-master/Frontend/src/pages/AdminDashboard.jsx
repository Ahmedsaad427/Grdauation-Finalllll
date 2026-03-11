import { useState, useEffect } from 'react';
import '../styles/Dashboard.css';
import { authService } from '../services/authService';
import { Link, useNavigate } from 'react-router-dom';

/**
 * AdminDashboard Component
 * 
 * Admin interface for managing organization users and signup requests.
 * Shows all users, their roles, and pending signup requests.
 * 
 * @component
 */
function AdminDashboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'requests'
  const [declineReason, setDeclineReason] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);

  const handleLogout = () => {
    authService.signout();
    navigate('/login');
  };

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.email !== 'admin@smartguard.com') {
      navigate('/login');
    } else {
      loadData();
    }
  }, [navigate]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Load all users
      const usersList = await authService.getAllUsers();
      setUsers(usersList);
      
      // Load pending signup requests
      const requests = await authService.getPendingSignups();
      setPendingRequests(requests);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(`فشل تحميل البيانات: ${err.message || 'يرجى المحاولة لاحقاً'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveSignup = async (requestId) => {
    try {
      await authService.approveSignup(requestId);
      setPendingRequests(prev => prev.filter(r => r.id !== requestId));
      // Reload users
      const usersList = await authService.getAllUsers();
      setUsers(usersList);
    } catch (err) {
      console.error('Error approving request:', err);
      setError('فشل الموافقة على الطلب');
    }
  };

  const handleDeclineSignup = async (requestId) => {
    if (!declineReason.trim()) {
      setError('يرجى إدخال السبب');
      return;
    }
    
    try {
      await authService.declineSignup(requestId, declineReason);
      setPendingRequests(prev => prev.filter(r => r.id !== requestId));
      setDeclineReason('');
      setSelectedRequest(null);
    } catch (err) {
      console.error('Error declining request:', err);
      setError('فشل رفض الطلب');
    }
  };

  const getRoleDisplay = (role) => {
    return role === 'admin' ? 'مسؤول' : 'موظف أمن';
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': return '#4CAF50';
      case 'pending': return '#FFC107';
      case 'rejected': return '#F44336';
      default: return '#757575';
    }
  };

  const getStatusDisplay = (status) => {
    switch(status) {
      case 'approved': return 'موافق عليه';
      case 'pending': return 'قيد الانتظار';
      case 'rejected': return 'مرفوض';
      default: return status;
    }
  };

  if (isLoading) {
    return (
      <div className="dashboard-container" dir="rtl" lang="ar">
        <div style={{ textAlign: 'center', paddingTop: '40px' }}>
          <div className="loading-spinner">جاري التحميل...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page" dir="rtl" lang="ar">
      {/* Header */}
      <header className="dashboard-hero">
        <div className="dashboard-content">
          <h1 className="dashboard-hero__title">لوحة تحكم المسؤول</h1>
          <p className="dashboard-hero__subtitle">إدارة المستخدمين والطلبات الجديدة</p>
          <div className="header-actions" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <Link to="/monitoring" className="save-btn" style={{ textDecoration: 'none' }}>
              العودة إلى المراقبة
            </Link>
            <button onClick={handleLogout} className="save-btn" style={{ background: 'var(--color-emergency)' }}>
              تسجيل الخروج
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        {/* Error Message */}
        {error && (
          <div className="error-message" style={{ background: 'var(--status-emergency-bg)', color: 'var(--status-emergency-text)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p>{error}</p>
            <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 'bold' }}>إغلاق</button>
          </div>
        )}

        {/* Tabs */}
        <div className="admin-tabs" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <button 
            className={`quick-btn ${activeTab === 'users' ? 'quick-btn--active' : ''}`}
            onClick={() => setActiveTab('users')}
            style={{ width: 'auto', padding: '0.75rem 2rem' }}
          >
            <span className="tab-icon" style={{ marginLeft: '0.5rem' }}>👥</span>
            المستخدمون ({users.length})
          </button>
          <button 
            className={`quick-btn ${activeTab === 'requests' ? 'quick-btn--active' : ''}`}
            onClick={() => setActiveTab('requests')}
            style={{ width: 'auto', padding: '0.75rem 2rem' }}
          >
            <span className="tab-icon" style={{ marginLeft: '0.5rem' }}>📝</span>
            الطلبات المعلقة ({pendingRequests.length})
          </button>
        </div>

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="tab-content">
            <section className="events-section">
              <h2 className="section-title">جميع المستخدمين</h2>
              {users.length === 0 ? (
                <p className="empty-state" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>لا توجد مستخدمون حالياً</p>
              ) : (
                <div className="table-container">
                  <table className="events-table">
                    <thead>
                      <tr>
                        <th>الاسم</th>
                        <th>البريد الإلكتروني</th>
                        <th>المنظمة</th>
                        <th>الدور</th>
                        <th>الحالة</th>
                        <th>تاريخ الإنشاء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr key={user.id}>
                          <td>{user.full_name}</td>
                          <td>{user.email}</td>
                          <td>{user.organization}</td>
                          <td>{getRoleDisplay(user.role)}</td>
                          <td>
                            <span 
                              className={`status-badge status-badge--${user.status === 'approved' ? 'resolved' : user.status === 'pending' ? 'pending' : 'emergency'}`}
                            >
                              {getStatusDisplay(user.status)}
                            </span>
                          </td>
                          <td>{new Date(user.created_at).toLocaleDateString('ar-EG')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="tab-content">
            <section className="events-section">
              <h2 className="section-title">طلبات التسجيل المعلقة</h2>
              {pendingRequests.length === 0 ? (
                <p className="empty-state" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>لا توجد طلبات معلقة</p>
              ) : (
                <div className="requests-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                  {pendingRequests.map(request => (
                    <div key={request.id} className="settings-card" style={{ flexDirection: 'column', padding: '1.5rem', gap: '1rem' }}>
                      <div className="request-info">
                        <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{request.full_name}</h3>
                        <p className="request-email" style={{ color: 'var(--accent-primary)', fontWeight: '500', marginBottom: '0.5rem' }}>{request.email}</p>
                        <p className="request-org" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>المنظمة: {request.organization}</p>
                        <p className="request-role" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>الدور المطلوب: {getRoleDisplay(request.role)}</p>
                        <p className="request-date" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                          تاريخ الطلب: {new Date(request.created_at).toLocaleDateString('ar-EG')}
                        </p>
                      </div>
                      
                      <div className="request-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem' }}>
                        <button 
                          className="save-btn"
                          onClick={() => handleApproveSignup(request.id)}
                          style={{ padding: '0.5rem 1.5rem', fontSize: '0.85rem' }}
                        >
                          ✓ الموافقة
                        </button>
                        
                        {selectedRequest !== request.id ? (
                          <button 
                            className="save-btn"
                            onClick={() => setSelectedRequest(request.id)}
                            style={{ padding: '0.5rem 1.5rem', fontSize: '0.85rem', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                          >
                            ✕ الرفض
                          </button>
                        ) : (
                          <div className="decline-form" style={{ width: '100%', marginTop: '1rem' }}>
                            <textarea
                              placeholder="أدخل السبب (اختياري)"
                              value={declineReason}
                              onChange={(e) => setDeclineReason(e.target.value)}
                              maxLength={200}
                              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', marginBottom: '0.5rem' }}
                            />
                            <div className="form-buttons" style={{ display: 'flex', gap: '0.5rem' }}>
                              <button 
                                className="save-btn"
                                onClick={() => handleDeclineSignup(request.id)}
                                style={{ background: 'var(--color-emergency)', padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                              >
                                تأكيد الرفض
                              </button>
                              <button 
                                className="save-btn"
                                onClick={() => {
                                  setSelectedRequest(null);
                                  setDeclineReason('');
                                }}
                                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                              >
                                إلغاء
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { authService } from '../services/authService';
import Footer from '../components/Footer/Footer';
import '../styles/Monitoring.css';
import '../components/Hero/Hero.css';
import logoImage from '../assets/images/LogoU.png';

function Monitoring({ events = [], unreadCount = 0, wsConnected = false, isWsConnecting = false, theme, toggleTheme }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('score'); // 'score', 'time', 'location'
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  const handleLogout = () => {
    authService.signout();
    navigate('/login');
  };

  // Fetch initial camera status
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:8001/camera/status');
        setCameraEnabled(response.data.enabled);
      } catch (err) {
        console.error('Failed to fetch camera status:', err);
      }
    };
    fetchStatus();
  }, []);

  const toggleCamera = async () => {
    try {
      setIsLoading(true);
      const response = await axios.post('http://127.0.0.1:8001/camera/toggle');
      setCameraEnabled(response.data.enabled);
    } catch (err) {
      console.error('Failed to toggle camera:', err);
      alert('فشل التحكم في الكاميرا');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  const handleNotificationClick = () => {
    setShowNotifications(false);
    // Navigate to Dashboard with hash
    navigate('/Dashboard#events-table');
  };

  // Scroll to events table after navigation completes
  useEffect(() => {
    // This effect will run when component mounts or when route changes
    const checkAndScroll = () => {
      if (window.location.pathname === '/Dashboard' && window.location.hash === '#events-table') {
        const timeout = setTimeout(() => {
          const eventsTable = document.querySelector('.events-section');
          if (eventsTable) {
            eventsTable.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100);
        
        return () => clearTimeout(timeout);
      }
    };

    checkAndScroll();
  }, []); // Empty dependency array - this will run when component mounts

  const getPendingEvents = () => {
    return events.filter(event => event.status === 'قيد الانتظار').slice(0, 5);
  };

  const filteredEvents = events
    .filter(event =>
      !searchQuery ||
      event.location.includes(searchQuery) ||
      event.datetime.includes(searchQuery) ||
      event.status.includes(searchQuery) ||
      (event.modelUsed && event.modelUsed.includes(searchQuery))
    )
    .sort((a, b) => {
      if (sortBy === 'score') {
        const scoreA = parseFloat(a.confidence) || 0;
        const scoreB = parseFloat(b.confidence) || 0;
        return scoreB - scoreA;
      } else if (sortBy === 'time') {
        return new Date(b.id) - new Date(a.id); // Assuming id is timestamp
      } else if (sortBy === 'location') {
        return a.location.localeCompare(b.location);
      }
      return 0;
    });

  return (
    <div className="monitoring-page">
      {/* --- Navbar --- */}
      <header className="hero-header">
        <div className="hero-header__brand">
          <img src={logoImage} alt="" className="hero-header__logo-icon" aria-hidden />
          <span className="hero-header__brand-name">حارس ذكي</span>
        </div>
        <nav className="hero-header__nav">
          <Link to="/" className="hero-header__link">الرئيسية</Link>
          <Link to="/Dashboard" className="hero-header__link">لوحة التحكم</Link>
          {currentUser && currentUser.role === 'admin' && currentUser.email !== 'admin@smartguard.com' && (
            <Link to="/organization-staff" className="hero-header__link">موظفو المنظمة</Link>
          )}
          <Link to="/Monitoring" className="hero-header__link" style={{color: '#8b5cf6'}}>نظام المراقبة</Link>
        </nav>
        <div className="hero-header__actions">
          <div className={`ws-status-indicator ${wsConnected ? 'connected' : isWsConnecting ? 'connecting' : 'disconnected'}`}>
            <span className="ws-status-dot"></span>
            <span className="ws-status-text">
              {wsConnected ? 'متصل بنظام التنبيهات' : isWsConnecting ? 'جاري الاتصال...' : 'فشل الاتصال بالنظام'}
            </span>
          </div>
          <div className="notification-dropdown">
            <button 
              type="button" 
              className="hero-header__icon-btn" 
              aria-label="الإشعارات"
              onClick={toggleNotifications}
            >
              <span className="hero-header__bell-icon" />
              {unreadCount > 0 && (
                <span className="hero-header__badge" aria-label={`${unreadCount} إشعارات جديدة`}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            
            {showNotifications && unreadCount > 0 && (
              <div className="notification-dropdown__menu">
                <div className="notification-dropdown__header">
                  <h4>الإشعارات الجديدة</h4>
                  <span className="notification-dropdown__count">{unreadCount} إشعارات</span>
                </div>
                <div className="notification-dropdown__list">
                  {getPendingEvents().map(event => (
                    <button 
                      key={event.id}
                      className="notification-dropdown__item"
                      onClick={handleNotificationClick}
                    >
                      <div className="notification-dropdown__location">{event.location}</div>
                      <div className="notification-dropdown__time">{event.datetime}</div>
                    </button>
                  ))}
                </div>
                <div className="notification-dropdown__footer">
                  <button 
                    className="notification-dropdown__view-all"
                    onClick={handleNotificationClick}
                  >
                    عرض جميع الإشعارات
                  </button>
                </div>
              </div>
            )}
          </div>
          <button onClick={handleLogout} className="hero-header__login" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            تسجيل الخروج
          </button>
        </div>
      </header>

      {/* --- Hero Section --- */}
      <section className="monitoring-hero">
        <h1 className="monitoring-hero__title">نظام المراقبة المباشر</h1>
        <p className="monitoring-hero__subtitle">مراقبة مباشرة على مدار الساعة بتقنية الذكاء الاصطناعي</p>
        <div className={`ws-status ${wsConnected ? 'connected' : 'disconnected'}`}>
          <span className="ws-dot"></span>
          {wsConnected ? 'متصل بنظام التنبيهات' : 'جاري الاتصال بنظام التنبيهات...'}
        </div>
      </section>
      
      <div className="monitoring-content">
        <div className="section-header-row">
          <h2 className="section-title">البث المباشر للكاميرات</h2>
          <div className="sorting-controls">
            <span className="sorting-label">ترتيب حسب:</span>
            <select 
              className="sorting-select" 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="score">الدقة (الأعلى أولاً)</option>
              <option value="time">الوقت (الأحدث أولاً)</option>
              <option value="location">الموقع (أبجدياً)</option>
            </select>
          </div>
        </div>
        
        <div className="camera-grid">
          {/* Main Camera View */}
          <div className="camera-main">
            <div className="camera-card camera-card--large">
              <div className="camera-header">
                <h3 className="camera-title">الكاميرا الرئيسية - مدخل الجامعة</h3>
                <div className="camera-header__actions">
                  <button 
                    className={`camera-toggle-btn ${cameraEnabled ? 'enabled' : 'disabled'}`}
                    onClick={toggleCamera}
                    disabled={isLoading}
                    title={cameraEnabled ? 'إغلاق الكاميرا' : 'تشغيل الكاميرا'}
                  >
                    {isLoading ? (
                      <span className="spinner"></span>
                    ) : cameraEnabled ? (
                      <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 1l22 22M21 21H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.17l2-3h7.66l2 3H21a2 2 0 0 1 2 2v9.34M10.17 10.17a4 4 0 1 0 5.66 5.66" />
                        </svg>
                        <span>إيقاف</span>
                      </>
                    ) : (
                      <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                          <circle cx="12" cy="13" r="4" />
                        </svg>
                        <span>تشغيل</span>
                      </>
                    )}
                  </button>
                  <span className={`live-indicator ${cameraEnabled ? 'active' : 'inactive'}`}>
                    <span className="live-dot"></span>
                    مباشر
                  </span>
                </div>
              </div>
              <div className="camera-view">
                {/* Live camera feed from backend */}
                <img 
                  src={`http://127.0.0.1:8001/stream/mjpeg?t=${Date.now()}`} 
                  alt="Live Camera Feed" 
                  className="camera-feed"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'block';
                  }}
                  onLoad={(e) => {
                    e.target.style.display = 'block';
                    if (e.target.nextSibling) {
                      e.target.nextSibling.style.display = 'none';
                    }
                  }}
                />
                {/* Placeholder for camera feed (shown if feed fails) */}
                <div className="camera-placeholder" style={{display: 'none'}}>
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                  <p>البث المباشر غير متوفر حالياً...</p>
                </div>
              </div>
              <div className="camera-footer">
                <span className="camera-time">آخر تحديث: الآن</span>
                <div className="camera-controls">
                  <button className="control-btn" title="تكبير">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.35-4.35" />
                      <line x1="11" y1="8" x2="11" y2="14" />
                      <line x1="8" y1="11" x2="14" y2="11" />
                    </svg>
                  </button>
                  <button className="control-btn" title="التقاط صورة">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                  </button>
                  <button className="control-btn" title="ملء الشاشة">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Camera Thumbnails */}
          <div className="camera-sidebar">
            <div className="camera-card camera-card--small">
              <div className="camera-header">
                <h4 className="camera-title--small">كاميرا 2 - الممر</h4>
                <span className="live-indicator live-indicator--small">
                  <span className="live-dot"></span>
                </span>
              </div>
              <div className="camera-view camera-view--small">
                <div className="camera-placeholder camera-placeholder--small">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="camera-card camera-card--small">
              <div className="camera-header">
                <h4 className="camera-title--small">كاميرا 3 - الساحة</h4>
                <span className="live-indicator live-indicator--small">
                  <span className="live-dot"></span>
                </span>
              </div>
              <div className="camera-view camera-view--small">
                <div className="camera-placeholder camera-placeholder--small">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="camera-card camera-card--small">
              <div className="camera-header">
                <h4 className="camera-title--small">كاميرا 4 - المدرج 1</h4>
                <span className="live-indicator live-indicator--small">
                  <span className="live-dot"></span>
                </span>
              </div>
              <div className="camera-view camera-view--small">
                <div className="camera-placeholder camera-placeholder--small">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- Events Log --- */}
        <h2 className="section-title">سجلات الأحداث والبحث</h2>
        <div className="events-section">
          <div className="search-bar">
            <button className="search-btn">
              <svg width="1rem" height="1rem" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              بحث
            </button>
            <div className="search-input-wrapper">
              <input 
                type="text" 
                className="search-input" 
                placeholder="البحث حسب التاريخ أو الموقع أو الكلمة الرئيسية..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <table className="events-table">
            <thead>
              <tr>
                <th>الموقع</th>
                <th>التاريخ والوقت</th>
                <th>الحالة</th>
                <th>الدقة</th>
                <th>النوع</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.length > 0 ? (
                filteredEvents.map((event) => (
                  <tr key={event.id} className={`row-${event.severity || 'normal'}`}>
                    <td>{event.location}</td>
                    <td>{event.datetime}</td>
                    <td>
                      <span className={`status-badge status-badge--${event.severity || 'normal'}`}>
                        {event.status}
                      </span>
                    </td>
                    <td>{event.confidence || '-'}</td>
                    <td>
                      <span className={`model-tag ${event.severity === 'emergency' ? 'model-tag--emergency' : event.severity === 'high' ? 'model-tag--fight' : 'model-tag--keras'}`}>
                        {event.modelUsed}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>
                    بانتظار اكتشاف أحداث من النموذج الحقيقي...
                  </td>
                </tr>
              )}
              </tbody>
          </table>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}

export default Monitoring;

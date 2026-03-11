import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer/Footer';
import { authService } from '../services/authService';
import '../styles/Dashboard.css';
import '../components/Hero/Hero.css';

function OrganizationStaff() {
  const navigate = useNavigate();
  const [organizationUsers, setOrganizationUsers] = useState([]);
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    if (currentUser && currentUser.role === 'admin') {
      authService.getAllUsers().then(allUsers => {
        const filteredUsers = allUsers.filter(user => 
          user.organization === currentUser.organization && user.role !== 'admin'
        );
        setOrganizationUsers(filteredUsers);
      });
    }
  }, [currentUser]);

  const handleLogout = () => {
    authService.signout();
    navigate('/login');
  };

  return (
    <div className="dashboard-page">
      {/* --- Navbar --- */}
      <header className="hero-header">
        <div className="hero-header__brand">
          <img src="/logo.jpg" alt="" className="hero-header__logo-icon" aria-hidden />
          <span className="hero-header__brand-name">حارس ذكي</span>
        </div>
        <nav className="hero-header__nav">
          <Link to="/" className="hero-header__link">الرئيسية</Link>
          <Link to="/dashboard" className="hero-header__link">لوحة التحكم</Link>
          {currentUser && currentUser.role === 'admin' && currentUser.email !== 'admin@smartguard.com' && (
            <Link to="/organization-staff" className="hero-header__link active">موظفو المنظمة</Link>
          )}
          <Link to="/Monitoring" className="hero-header__link">نظام المراقبة</Link>
        </nav>
        <div className="hero-header__actions">
          <button onClick={handleLogout} className="hero-header__login" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            تسجيل الخروج
          </button>
        </div>
      </header>

      {/* --- Hero Section --- */}
      <section className="dashboard-hero">
        <h1 className="dashboard-hero__title">موظفو المنظمة</h1>
        <p className="dashboard-hero__subtitle">عرض وإدارة موظفي الأمن في منظمتك</p>
      </section>
      
      <div className="dashboard-content">
        <div className="events-section">
          <table className="events-table">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>البريد الإلكتروني</th>
                <th>الدور</th>
              </tr>
            </thead>
            <tbody>
              {organizationUsers.length > 0 ? organizationUsers.map(user => (
                <tr key={user.id}>
                  <td>{user.full_name}</td>
                  <td>{user.email}</td>
                  <td>موظف أمن</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>
                    لا يوجد موظفون في هذه المنظمة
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

export default OrganizationStaff;

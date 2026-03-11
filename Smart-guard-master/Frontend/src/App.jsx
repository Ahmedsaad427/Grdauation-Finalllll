import { Suspense, lazy, useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import ScrollToTop from './components/ScrollToTop'
import ProtectedRoute from './components/ProtectedRoute'
import { authService } from './services/authService'
import './App.css'
import './styles/Theme.css'

// Lazy load pages for better performance
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import Monitoring from './pages/Monitoring'
import OrganizationStaff from './pages/OrganizationStaff'
import ThemeToggle from './components/ThemeToggle'

/**
 * Main application component with routing
 * Handles navigation between landing page, login, dashboard, and monitoring
 */
function App() {
  const [events, setEvents] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [isWsConnecting, setIsWsConnecting] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  // Handle theme changes at the app root level
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // WebSocket for real-time alerts
  useEffect(() => {
    let ws;
    let reconnectTimer;

    const connect = () => {
      ws = new WebSocket('ws://127.0.0.1:8001/ws/alerts');
      
      ws.onopen = () => {
        console.log('✅ Global WebSocket connected');
        setWsConnected(true);
        // Clear connection issues if they exist
        setIsWsConnecting(false);
      };

      ws.onmessage = (event) => {
        const alert = JSON.parse(event.data);
        console.log('🚨 Global New Alert Received:', alert);
        
        // Play alert sound
        try {
          const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          const oscillator = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          oscillator.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
          gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.1);
          gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
          oscillator.start();
          oscillator.stop(audioCtx.currentTime + 0.5);
        } catch (e) {
          console.error('Sound play failed:', e);
        }

        const confidenceValue = alert.confidence;
        let severity = 'low';
        let statusText = 'تنبيه';
        
        if (confidenceValue >= 0.8) {
          severity = 'emergency';
          statusText = 'حالة طوارئ 🔥';
        } else if (confidenceValue >= 0.5) {
          severity = 'high';
          statusText = 'خطير جداً ⚠️';
        } else if (confidenceValue >= 0.161) {
          severity = 'medium';
          statusText = 'تحذير 🔔';
        }

        const newEvent = {
          id: Date.now(),
          location: 'مدخل الجامعة',
          datetime: new Date(alert.timestamp).toLocaleString('ar-EG', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit'
          }),
          status: statusText,
          confidence: `${(confidenceValue * 100).toFixed(1)}%`,
          modelUsed: confidenceValue >= 0.7 ? 'Fight Detection' : 'Keras Model (Real)',
          priority: alert.priority || (severity === 'emergency' ? 'high' : severity),
          severity: severity
        };

        setEvents(prev => [newEvent, ...prev]);
      };

      ws.onerror = (error) => {
        console.error('❌ Global WebSocket error:', error);
        setWsConnected(false);
      };

      ws.onclose = () => {
        console.log('🔌 Global WebSocket disconnected. Retrying in 3s...');
        setWsConnected(false);
        setIsWsConnecting(true);
        reconnectTimer = setTimeout(connect, 3000);
      };
    };

    connect();

    return () => {
      if (ws) ws.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, []);

  // Calculate unread notifications (pending status)
  const unreadCount = events.filter(e => e.status === 'قيد الانتظار').length;

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="app" data-theme={theme}>
        <div className="theme-toggle-fixed">
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
        </div>
        <Suspense fallback={<div className="loading-screen">جاري التحميل...</div>}>
          <Routes>
            <Route 
              path="/" 
              element={<LandingPage unreadCount={unreadCount} />} 
            />
            <Route 
              path="/login" 
              element={<LoginPage theme={theme} toggleTheme={toggleTheme} />} 
            />
            <Route 
              path="/signup" 
              element={<SignupPage theme={theme} toggleTheme={toggleTheme} />} 
            />
            <Route 
              path="/dashboard" 
              element={<ProtectedRoute element={<Dashboard events={events} setEvents={setEvents} unreadCount={unreadCount} theme={theme} toggleTheme={toggleTheme} />} />} 
            />
            <Route 
              path="/admin-dashboard" 
              element={<ProtectedRoute element={<AdminDashboard theme={theme} toggleTheme={toggleTheme} />} />} 
            />
            <Route 
              path="/organization-staff" 
              element={<ProtectedRoute element={<OrganizationStaff theme={theme} toggleTheme={toggleTheme} />} />} 
            />
            <Route 
                path="/monitoring" 
                element={<ProtectedRoute element={<Monitoring 
                    events={events} 
                    unreadCount={unreadCount} 
                    wsConnected={wsConnected}
                    isWsConnecting={isWsConnecting}
                    theme={theme}
                    toggleTheme={toggleTheme}
                  />} />} 
              />
            {/* Catch all - redirect to login */}
            <Route 
              path="*" 
              element={<Navigate to="/login" replace />} 
            />
          </Routes>
        </Suspense>
      </div>
    </BrowserRouter>
  )
}

export default App
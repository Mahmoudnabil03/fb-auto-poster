import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, PenSquare, CalendarDays, Settings, Zap } from 'lucide-react';
import PostCreator from './components/PostCreator';
import ScheduleView from './components/ScheduleView';
import AutoPostGroups from './components/AutoPostGroups';
import AutoComment from './components/AutoComment';
import GroupScanner from './components/GroupScanner';

const Sidebar = ({ isConnected }) => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/create', label: 'Create Post', icon: <PenSquare size={20} /> },
    { path: '/schedule', label: 'Schedules', icon: <CalendarDays size={20} /> },
    { path: '/auto-post', label: 'Auto Post Groups', icon: <LayoutDashboard size={20} /> },
    { path: '/auto-comment', label: 'Auto Comment', icon: <Settings size={20} /> },
    { path: '/scan-groups', label: 'Scan Groups', icon: <Settings size={20} /> },
    { path: '/settings', label: 'Settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <img src="/logo.png" alt="AQARX Auto Poster" onError={(e) => {
            e.target.onerror = null; 
            e.target.src = "https://placehold.co/150x60/cc0000/ffffff?text=AQARX";
        }} />
      </div>
      {navItems.map((item) => (
        <Link 
          key={item.path} 
          to={item.path} 
          className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
        >
          {item.icon}
          {item.label}
        </Link>
      ))}
      <div style={{ marginTop: 'auto', padding: '15px', background: 'rgba(204, 0, 0, 0.05)', borderRadius: '10px' }}>
        <h4 style={{ margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '5px' }}><Zap size={16} /> Extension</h4>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Status: {isConnected ? <span style={{ color: 'green', fontWeight: 'bold' }}>Connected</span> : <span style={{ color: 'var(--primary-red)', fontWeight: 'bold' }}>Disconnected</span>}
        </div>
      </div>
    </div>
  );
};

const DashboardHome = ({ isConnected }) => (
  <div>
    <div className="page-header">
      <h1 className="page-title">Dashboard Overview</h1>
    </div>
    <div className="post-creator-grid">
      <div className="glass-panel" style={{ padding: '30px' }}>
        <h3>Active Extension Connection</h3>
        <p>Status: {isConnected ? <span className="status-badge status-success">Connected</span> : <span className="status-badge" style={{ background: '#ffeeee', color: 'var(--primary-red)' }}>Disconnected</span>}</p>
        <p style={{ color: 'var(--text-muted)' }}>{isConnected ? 'AQARX Auto Poster Extension is active and ready to process posts.' : 'Extension is not responding. Please make sure it is installed and enabled.'}</p>
        <Link to="/create" className="btn-primary" style={{ marginTop: '15px', textDecoration: 'none' }}>
          Create New Post
        </Link>
      </div>
      <div className="glass-panel" style={{ padding: '30px' }}>
        <h3>Today's Summary</h3>
        <div style={{ display: 'flex', gap: '40px', marginTop: '20px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '3rem', color: 'var(--primary-red)' }}>0</h2>
            <p style={{ fontWeight: 'bold' }}>Posts Sent</p>
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '3rem', color: '#f39c12' }}>0</h2>
            <p style={{ fontWeight: 'bold' }}>Pending</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

function App() {
  const [isConnected, setIsConnected] = React.useState(false);

  React.useEffect(() => {
    // Ping extension every 3 seconds to check connection
    const interval = setInterval(() => {
      window.postMessage({ type: 'FROM_DASHBOARD', payload: { action: 'PING' } }, '*');
    }, 3000);

    const handleMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'FROM_EXTENSION' && event.data?.payload?.action === 'PONG') {
        setIsConnected(true);
      }
    };

    window.addEventListener('message', handleMessage);
    
    // Set initial ping
    window.postMessage({ type: 'FROM_DASHBOARD', payload: { action: 'PING' } }, '*');

    return () => {
      clearInterval(interval);
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  return (
    <Router>
      <div className="app-layout">
        <Sidebar isConnected={isConnected} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<DashboardHome isConnected={isConnected} />} />
            <Route path="/create" element={<PostCreator />} />
            <Route path="/schedule" element={<ScheduleView />} />
            <Route path="/auto-post" element={<AutoPostGroups />} />
            <Route path="/auto-comment" element={<AutoComment />} />
            <Route path="/scan-groups" element={<GroupScanner />} />
            <Route path="/settings" element={<div className="page-header"><h1 className="page-title">Settings</h1></div>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

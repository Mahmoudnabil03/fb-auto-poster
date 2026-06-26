import React, { useState } from 'react';
import { Search, Copy, CheckCircle2 } from 'lucide-react';

const GroupScanner = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [groups, setGroups] = useState([]);
  const [logs, setLogs] = useState([]);
  const [copied, setCopied] = useState(false);

  const handleScan = () => {
    setIsScanning(true);
    setGroups([]);
    setLogs([{ time: new Date().toLocaleTimeString(), message: 'Initiating scan...' }]);

    // Send to extension
    window.postMessage({
      type: 'FROM_DASHBOARD',
      payload: { action: 'START_GROUP_SCAN' }
    }, '*');
  };

  const handleCopy = () => {
    const text = groups.map(g => g.url).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Listen for progress updates from the extension
  React.useEffect(() => {
    const handleMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data.type === 'FROM_EXTENSION') {
        const payload = event.data.payload;
        if (payload.action === 'SCAN_PROGRESS') {
          setLogs(prev => [{ time: new Date().toLocaleTimeString(), message: payload.message }, ...prev]);
        } else if (payload.action === 'SCAN_COMPLETE') {
          setIsScanning(false);
          setGroups(payload.groups || []);
          setLogs(prev => [{ time: new Date().toLocaleTimeString(), message: `Scan finished! Found ${payload.groups?.length || 0} groups.` }, ...prev]);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Scan Facebook Groups</h1>
        <button className="btn-primary" onClick={handleScan} disabled={isScanning}>
          <Search size={18} /> {isScanning ? 'Scanning...' : 'Scan My Groups'}
        </button>
      </div>

      <div className="post-creator-grid">
        <div className="glass-panel" style={{ padding: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 style={{ margin: 0 }}>Extracted Groups ({groups.length})</h3>
            {groups.length > 0 && (
              <button className="btn-secondary" onClick={handleCopy} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                {copied ? <CheckCircle2 size={16} color="green" /> : <Copy size={16} />}
                {copied ? 'Copied URLs' : 'Copy All URLs'}
              </button>
            )}
          </div>
          
          <div style={{ background: 'rgba(255,255,255,0.5)', borderRadius: '8px', padding: '15px', border: '1px solid var(--silver)', minHeight: '300px', maxHeight: '400px', overflowY: 'auto' }}>
            {groups.length === 0 && !isScanning && (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '100px' }}>
                Click 'Scan My Groups' to extract the groups you are a member of.
              </div>
            )}
            {isScanning && groups.length === 0 && (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '100px' }}>
                Scanning Facebook... Please wait.
              </div>
            )}
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {groups.map((group, idx) => (
                <li key={idx} style={{ padding: '10px', borderBottom: '1px solid rgba(0,0,0,0.05)', fontSize: '0.9rem' }}>
                  <div style={{ fontWeight: 'bold' }}>{group.name}</div>
                  <div style={{ color: 'var(--primary-red)', fontSize: '0.8rem', wordBreak: 'break-all' }}>{group.url}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="glass-panel preview-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 15px 0', color: 'var(--text-muted)' }}>Scan Activity</h3>
          
          <div style={{ flex: 1, background: 'rgba(0,0,0,0.03)', borderRadius: '8px', padding: '15px', overflowY: 'auto', border: '1px solid var(--silver)', minHeight: '200px' }}>
            {logs.length === 0 && <div style={{ fontSize: '0.85rem', color: '#999' }}>Waiting to start...</div>}
            {logs.map((log, index) => (
              <div key={index} style={{ fontSize: '0.85rem', marginBottom: '8px', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '4px' }}>
                <span style={{ color: 'var(--text-muted)', marginRight: '8px' }}>[{log.time}]</span>
                <span>{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupScanner;

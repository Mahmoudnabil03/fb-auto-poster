import React, { useState } from 'react';
import { Play, Square, Users, Clock, AlignLeft } from 'lucide-react';

const AutoPostGroups = () => {
  const [urls, setUrls] = useState('');
  const [content, setContent] = useState('');
  const [delay, setDelay] = useState(60);
  const [isCampaignRunning, setIsCampaignRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);

  const handleStartCampaign = () => {
    const targetUrls = urls.split('\n').map(u => u.trim()).filter(u => u);
    if (targetUrls.length === 0 || !content) {
      alert('Please enter at least one Group URL and Post Content.');
      return;
    }

    setIsCampaignRunning(true);
    setProgress(0);
    setLogs([{ time: new Date().toLocaleTimeString(), message: 'Campaign started...' }]);

    // Send to extension
    window.postMessage({
      type: 'FROM_DASHBOARD',
      payload: {
        action: 'START_CAMPAIGN',
        campaignType: 'GROUP_POST',
        urls: targetUrls,
        content: content,
        delay: parseInt(delay, 10)
      }
    }, '*');
  };

  const handleStopCampaign = () => {
    setIsCampaignRunning(false);
    window.postMessage({
      type: 'FROM_DASHBOARD',
      payload: { action: 'STOP_CAMPAIGN' }
    }, '*');
    setLogs(prev => [{ time: new Date().toLocaleTimeString(), message: 'Campaign stopped by user.' }, ...prev]);
  };

  // Listen for progress updates from the extension
  React.useEffect(() => {
    const handleMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data.type === 'FROM_EXTENSION') {
        const payload = event.data.payload;
        if (payload.action === 'CAMPAIGN_PROGRESS') {
          setProgress(payload.progress);
          setLogs(prev => [{ time: new Date().toLocaleTimeString(), message: payload.message }, ...prev]);
        } else if (payload.action === 'CAMPAIGN_COMPLETE') {
          setIsCampaignRunning(false);
          setProgress(100);
          setLogs(prev => [{ time: new Date().toLocaleTimeString(), message: 'Campaign finished!' }, ...prev]);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Auto Post to Groups</h1>
        {!isCampaignRunning ? (
          <button className="btn-primary" onClick={handleStartCampaign}>
            <Play size={18} /> Start Campaign
          </button>
        ) : (
          <button className="btn-secondary" style={{ color: 'var(--primary-red)' }} onClick={handleStopCampaign}>
            <Square size={18} /> Stop Campaign
          </button>
        )}
      </div>

      <div className="post-creator-grid">
        <div className="glass-panel" style={{ padding: '30px' }}>
          <div className="form-group">
            <label><Users size={16} style={{ verticalAlign: 'middle', marginRight: '5px' }} /> Target Group URLs</label>
            <textarea 
              className="input-field" 
              rows="5" 
              placeholder="https://www.facebook.com/groups/example1&#10;https://www.facebook.com/groups/example2"
              value={urls}
              onChange={(e) => setUrls(e.target.value)}
              disabled={isCampaignRunning}
            ></textarea>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '5px' }}>One URL per line.</div>
          </div>
          
          <div className="form-group">
            <label><AlignLeft size={16} style={{ verticalAlign: 'middle', marginRight: '5px' }} /> Post Content</label>
            <textarea 
              className="input-field" 
              rows="6" 
              placeholder="Hello everyone! Check out this new update..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isCampaignRunning}
            ></textarea>
          </div>

          <div className="form-group">
            <label><Clock size={16} style={{ verticalAlign: 'middle', marginRight: '5px' }} /> Delay Between Posts (seconds)</label>
            <input 
              type="number" 
              className="input-field" 
              value={delay}
              onChange={(e) => setDelay(e.target.value)}
              min="10"
              disabled={isCampaignRunning}
            />
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '5px' }}>We recommend 60+ seconds to avoid being flagged as spam.</div>
          </div>
        </div>

        <div className="glass-panel preview-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 15px 0', color: 'var(--text-muted)' }}>Campaign Progress</h3>
          
          <div style={{ width: '100%', background: 'rgba(0,0,0,0.1)', height: '10px', borderRadius: '5px', marginBottom: '20px' }}>
            <div style={{ width: `${progress}%`, background: 'var(--primary-red)', height: '100%', borderRadius: '5px', transition: 'width 0.3s ease' }}></div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '20px' }}>{progress}% Completed</div>

          <div style={{ flex: 1, background: 'rgba(0,0,0,0.03)', borderRadius: '8px', padding: '15px', overflowY: 'auto', border: '1px solid var(--silver)', minHeight: '200px' }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9rem' }}>Activity Log</h4>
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

export default AutoPostGroups;

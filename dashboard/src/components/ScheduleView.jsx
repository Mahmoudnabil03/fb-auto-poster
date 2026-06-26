import React from 'react';
import { Plus, Play, Pause, Trash2 } from 'lucide-react';

const ScheduleView = () => {
  const mockSchedules = [];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Posting Schedules</h1>
        <button className="btn-primary">
          <Plus size={18} /> New Schedule
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '30px' }}>
        <div className="schedule-list">
          {mockSchedules.map(schedule => (
            <div key={schedule.id} className="schedule-item" style={{ background: 'rgba(255, 255, 255, 0.5)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.8)' }}>
              <div className="schedule-info">
                <div className="schedule-title">{schedule.title}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Target: {schedule.group}</div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div className="schedule-time">{schedule.time}</div>
                
                <span className={`status-badge status-${schedule.status}`}>
                  {schedule.status}
                </span>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn-secondary" style={{ padding: '8px', borderRadius: '50%' }} title="Pause">
                    <Pause size={16} />
                  </button>
                  <button className="btn-secondary" style={{ padding: '8px', borderRadius: '50%', color: 'var(--primary-red)' }} title="Delete">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ScheduleView;

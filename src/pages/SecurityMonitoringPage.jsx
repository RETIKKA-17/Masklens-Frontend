import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MaskBadge } from '../components/ui/SharedUI';
import { useAppState } from '../context/AppStateContext';

// Implements S1.dc.html (Security Monitoring)
export default function SecurityMonitoringPage() {
  const navigate = useNavigate();
  const { accessRequests } = useAppState();
  const waitingCount = accessRequests.filter((r) => r.status === 'Pending').length;

  const alerts = [
    { level: 'High', alert: '3 rejected queries in 10 minutes', who: 'rahul.verma · Teller', when: '09:58' },
    { level: 'Medium', alert: 'Teller tried another branch', who: 'divya.n · Teller', when: '08:47' },
    { level: 'Medium', alert: 'Role changed to inactive', who: 'karthik.r · by Priya Nair', when: 'Yesterday' },
    { level: 'Low', alert: 'Scan found 3 new sensitive columns', who: 'System · loans_db', when: '08:30' },
  ];

  const bars = [
    { x: 10, y: 90, h: 20 },
    { x: 44, y: 76, h: 34 },
    { x: 78, y: 98, h: 12 },
    { x: 112, y: 82, h: 28 },
    { x: 146, y: 50, h: 60 },
    { x: 180, y: 92, h: 18 },
    { x: 214, y: 86, h: 24 },
  ];

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Security Monitoring</h1>
          <div className="ml-page-sub">
            Watch for rejected access, privileged changes and unusual activity.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn sec" onClick={() => navigate('/audit')}>
            Open Audit &amp; Verification
          </button>
          <button type="button" className="btn pri" onClick={() => navigate('/access-requests')}>
            Access requests ({waitingCount})
          </button>
        </div>
      </div>

      <div className="bx ml-kpi-4">
        <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
          <div className="lb">Rejected attempts</div>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#B42318' }}>13</div>
          <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Last 7 days</div>
        </div>
        <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
          <div className="lb">Policy changes</div>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>2</div>
          <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>This week</div>
        </div>
        <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
          <div className="lb">Role changes</div>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>1</div>
          <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>This week</div>
        </div>
        <div style={{ padding: '18px 22px' }}>
          <div className="lb">Access requests</div>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>{waitingCount}</div>
          <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>
            <Link to="/access-requests">Waiting</Link>
          </div>
        </div>
      </div>

      <div className="ml-grid-2-1">
        <div className="bx ml-table-scroll">
          <div className="hd" style={{ paddingBottom: 12 }}>
            <h2 className="t">Alerts</h2>
            <Link to="/audit">View all</Link>
          </div>
          <div style={{ minWidth: 520 }}>
            <div className="row rh" style={{ gridTemplateColumns: '.7fr 1.8fr 1.2fr .8fr' }}>
              <span>Level</span><span>Alert</span><span>Who</span><span>When</span>
            </div>
            {alerts.map((a, idx) => (
              <div key={idx} className="row" style={{ gridTemplateColumns: '.7fr 1.8fr 1.2fr .8fr' }}>
                <span><MaskBadge mode={a.level} /></span>
                <span style={{ fontWeight: 500 }}>{a.alert}</span>
                <span style={{ color: '#5F6B7E' }}>{a.who}</span>
                <span style={{ color: '#5F6B7E' }}>{a.when}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bx" style={{ padding: '20px 24px' }}>
          <h2 className="t" style={{ marginBottom: 10 }}>Rejected attempts, last 7 days</h2>
          <svg viewBox="0 0 250 120" width="100%" role="img" aria-label="Bar chart of rejected attempts per day for 7 days" style={{ display: 'block' }}>
            <path d="M0 110h250" stroke="#CBD3E0" />
            {bars.map((b, i) => (
              <rect key={i} x={b.x} y={b.y} width="22" height={b.h} rx="3" fill="#D14343" />
            ))}
          </svg>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#5F6B7E', marginTop: 4 }}>
            <span>7 Dec</span>
            <span>13 Dec</span>
          </div>
        </div>
      </div>
    </>
  );
}


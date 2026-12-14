import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { DB_HEALTH_SERIES, DB_INCIDENTS } from '../data/mockConnections';
import { StatusDot, MaskBadge } from '../components/ui/SharedUI';

// Matches X2.dc.html (DBA — Database Health)
export default function DatabaseHealthPage() {
  const { connections } = useAppState();
  const { showToast } = useToast();
  const [selectedDb, setSelectedDb] = useState(connections[0]?.name || 'Core Banking');

  const series = DB_HEALTH_SERIES[selectedDb] || DB_HEALTH_SERIES['Core Banking'];
  const maxVal = Math.max(...series, 30);
  const points = series
    .map((v, i) => {
      const x = Math.round((i / (series.length - 1)) * 560) + 20;
      const y = Math.round(130 - (v / maxVal) * 105);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Database Health</h1>
          <div className="ml-page-sub">
            24-hour connectivity, read latency, and scanner pool status across bank databases.
          </div>
        </div>
        <button
          type="button"
          className="btn sec"
          onClick={() => showToast(`Pinged all ${connections.length} connections — status refreshed`)}
        >
          Run health check
        </button>
      </div>

      {/* 3 DB Health Cards */}
      <div className="ml-grid-3">
        {connections.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedDb(c.name)}
            className="bx"
            style={{
              padding: '18px 20px',
              textAlign: 'left',
              cursor: 'pointer',
              border: selectedDb === c.name ? '2px solid #0B1F4B' : '1px solid #E3E8EF',
              background: '#fff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 15 }}>{c.name}</span>
              <StatusDot label={c.status} color={c.statusColor} />
            </div>
            <div className="m" style={{ fontSize: 12, color: '#5F6B7E', marginBottom: 14 }}>{c.type} · {c.host}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span>Latency: <b>{c.responseMs} ms</b></span>
              <span>Uptime: <b>{c.uptime}</b></span>
            </div>
          </button>
        ))}
      </div>

      {/* 24h Response Polyline Chart */}
      <div className="bx" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h2 className="t">24-hour response time — {selectedDb}</h2>
            <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Metadata read probe latency (ms)</div>
          </div>
          <Link to="/connections">View connections</Link>
        </div>
        <svg viewBox="0 0 600 150" width="100%" height="150" role="img" aria-label="24h latency line chart">
          <line x1="20" y1="25" x2="580" y2="25" stroke="#EEF1F6" />
          <line x1="20" y1="78" x2="580" y2="78" stroke="#EEF1F6" />
          <line x1="20" y1="130" x2="580" y2="130" stroke="#CBD3E0" />
          <polyline
            fill="none"
            stroke={selectedDb === 'Branch Local' ? '#D97706' : '#0B1F4B'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
        </svg>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#5F6B7E' }}>
          <span>24h ago</span>
          <span>12h ago</span>
          <span>Now</span>
        </div>
      </div>

      {/* Recent Incidents */}
      <div className="bx ml-table-scroll">
        <div className="hd" style={{ paddingBottom: 12 }}>
          <h2 className="t">Recent connectivity incidents</h2>
        </div>
        <div style={{ minWidth: 620 }}>
          <div className="row rh" style={{ gridTemplateColumns: '.8fr 1fr 2fr 1fr .8fr .9fr' }}>
            <span>ID</span><span>Database</span><span>Details</span><span>When</span><span>Severity</span><span>Status</span>
          </div>
          {DB_INCIDENTS.map((inc) => (
            <div key={inc.id} className="row" style={{ gridTemplateColumns: '.8fr 1fr 2fr 1fr .8fr .9fr' }}>
              <span className="m">{inc.id}</span>
              <span style={{ fontWeight: 600 }}>{inc.db}</span>
              <span>{inc.issue}</span>
              <span style={{ color: '#5F6B7E' }}>{inc.when}</span>
              <span><MaskBadge mode={inc.severity} /></span>
              <span><MaskBadge mode={inc.status} /></span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}


import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { MaskBadge } from '../components/ui/SharedUI';
import { DownloadIcon, SearchIcon } from '../components/Icons';

// Implements U2.dc.html (Auditor Access History) & U3.dc.html (Compliance Reports)
export function AccessHistoryPage() {
  const { auditEvents } = useAppState();
  const [search, setSearch] = useState('');

  const filtered = auditEvents.filter((ev) => {
    const q = search.trim().toLowerCase();
    return !q || ev.who.toLowerCase().includes(q) || ev.target.toLowerCase().includes(q) || ev.summary.toLowerCase().includes(q);
  });

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Access History</h1>
          <div className="ml-page-sub">
            Read-only history of every customer lookup, SQL execution, and blocked access attempt.
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', maxWidth: 360 }}>
        <SearchIcon size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#5F6B7E' }} />
        <input
          className="in"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search user, table, or action..."
          style={{ paddingLeft: 38 }}
        />
      </div>

      <div className="bx ml-table-scroll">
        <div style={{ minWidth: 680 }}>
          <div className="row rh" style={{ gridTemplateColumns: '.7fr 1fr 1fr 1.3fr .8fr .8fr' }}>
            <span>Event</span><span>User</span><span>Role</span><span>Target</span><span>Status</span><span>When</span>
          </div>
          {filtered.map((ev) => (
            <div key={ev.id} className="row" style={{ gridTemplateColumns: '.7fr 1fr 1fr 1.3fr .8fr .8fr' }}>
              <Link to={`/audit/${ev.id}`} className="m">{ev.id}</Link>
              <span style={{ fontWeight: 600 }}>{ev.who}</span>
              <span>{ev.role}</span>
              <span className="m" style={{ fontSize: 12.5 }}>{ev.target}</span>
              <span><MaskBadge mode={ev.status} /></span>
              <span style={{ color: '#5F6B7E' }}>{ev.when}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function ComplianceReportsPage() {
  const { reports, setReports } = useAppState();
  const { showToast } = useToast();
  const [reportTitle, setReportTitle] = useState('Monthly RBI Masking & Access Attestation');
  const [period, setPeriod] = useState('Dec 2026');

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!reportTitle.trim()) return;
    const created = {
      id: `RPT-2026-${Math.floor(20 + Math.random() * 70)}`,
      title: reportTitle.trim(),
      period,
      generated: 'Just now',
      status: 'Ready',
      size: '1.2 MB',
    };
    setReports((prev) => [created, ...prev]);
    showToast(`Generated ${created.title}`);
  };

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Compliance Reports</h1>
          <div className="ml-page-sub">
            Generate signed regulatory reports verifying data masking enforcement and audit integrity.
          </div>
        </div>
      </div>

      <div className="ml-grid-24-1">
        <div className="bx ml-table-scroll">
          <div className="hd" style={{ paddingBottom: 12 }}>
            <h2 className="t">Generated reports</h2>
          </div>
          <div style={{ minWidth: 560 }}>
            <div className="row rh" style={{ gridTemplateColumns: '.9fr 1.8fr .8fr .8fr 110px' }}>
              <span>ID</span><span>Title</span><span>Period</span><span>Generated</span><span>Download</span>
            </div>
            {reports.map((r) => (
              <div key={r.id} className="row" style={{ gridTemplateColumns: '.9fr 1.8fr .8fr .8fr 110px' }}>
                <span className="m">{r.id}</span>
                <span style={{ fontWeight: 600 }}>{r.title}</span>
                <span>{r.period}</span>
                <span style={{ color: '#5F6B7E' }}>{r.generated}</span>
                <button
                  type="button"
                  className="btn sec"
                  style={{ height: 30, padding: '0 10px', fontSize: 12.5 }}
                  onClick={() => showToast(`Downloaded ${r.id}.pdf (${r.size})`)}
                >
                  <DownloadIcon size={14} />
                  <span>PDF</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleGenerate} className="bx" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="t">Generate report</h2>
          <div>
            <label className="fl" htmlFor="rpt-title">Report name</label>
            <input id="rpt-title" className="in" value={reportTitle} onChange={(e) => setReportTitle(e.target.value)} />
          </div>
          <div>
            <label className="fl" htmlFor="rpt-period">Period</label>
            <select id="rpt-period" className="in sel-native" value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="Dec 2026">Dec 2026</option>
              <option value="Q4 2026">Q4 2026</option>
              <option value="FY 2026">FY 2026</option>
            </select>
          </div>
          <button type="submit" className="btn pri">Generate signed PDF</button>
        </form>
      </div>
    </>
  );
}


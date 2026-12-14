import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { VERIFICATION_BASELINE_TABLES, VERIFICATION_DIFF_TABLES } from '../data/mockAudit';
import { maskLensService } from '../services/api';
import { MaskBadge } from '../components/ui/SharedUI';
import { ArrowLeftIcon, SearchIcon, CheckIcon, AlertTriangleIcon } from '../components/Icons';

// Implements Audit.dc.html, AuditEvent.dc.html, F5 (Rejected filter), F3 (Verification Passed), F4 (Verification Differences)
export default function AuditPage({ mode = 'main' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { auditEvents } = useAppState();
  const { showToast } = useToast();

  const [tab, setTab] = useState('Audit log');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedEventId, setSelectedEventId] = useState(auditEvents[0]?.id || 'Q-20481');

  // F3 / F4 verification state
  const [simulateDiff, setSimulateDiff] = useState(false);
  const [verifying, setVerifying] = useState(false);

  // AuditEvent detail route (/audit/:id)
  if (mode === 'detail') {
    const evt = auditEvents.find((e) => e.id === id) || auditEvents[0];
    return (
      <>
        <div>
          <button type="button" className="btn sec" style={{ height: 34, padding: '0 12px' }} onClick={() => navigate('/audit')}>
            <ArrowLeftIcon size={15} />
            <span>Back to Audit &amp; Verification</span>
          </button>
        </div>

        <div className="ml-page-head">
          <div>
            <h1 className="ml-page-title">Event <span className="m">{evt.id}</span></h1>
            <div className="ml-page-sub">
              {evt.who} ({evt.role}) · {evt.target} · {evt.when}
            </div>
          </div>
          <MaskBadge mode={evt.status} />
        </div>

        <div className="bx ml-kpi-5">
          <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
            <div className="lb">Type</div>
            <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>{evt.type}</div>
          </div>
          <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
            <div className="lb">Actor</div>
            <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>{evt.who}</div>
          </div>
          <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
            <div className="lb">Rows returned</div>
            <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>{evt.rowsReturned}</div>
          </div>
          <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
            <div className="lb">Duration</div>
            <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>{evt.durationMs} ms</div>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div className="lb">Branch</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginTop: 6 }}>{evt.branch}</div>
          </div>
        </div>

        <div className="ml-grid-2-1">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="bx" style={{ padding: '20px 24px' }}>
              <h2 className="t" style={{ marginBottom: 10 }}>Statement / Action payload</h2>
              <pre
                className="m"
                style={{
                  margin: 0,
                  padding: '14px 16px',
                  borderRadius: 8,
                  background: '#F8FAFC',
                  border: '1px solid #E3E8EF',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {evt.sql}
              </pre>
            </div>

            {evt.columnsMasked.length > 0 && (
              <div className="bx ml-table-scroll">
                <div className="hd" style={{ paddingBottom: 12 }}>
                  <h2 className="t">Masking applied</h2>
                </div>
                <div style={{ minWidth: 420 }}>
                  <div className="row rh" style={{ gridTemplateColumns: '1fr 1fr 1.4fr' }}>
                    <span>Column</span><span>Data type</span><span>Rule enforced</span>
                  </div>
                  {evt.columnsMasked.map((cm, idx) => (
                    <div key={idx} className="row" style={{ gridTemplateColumns: '1fr 1fr 1.4fr' }}>
                      <span className="m" style={{ fontWeight: 600 }}>{cm.column}</span>
                      <span>{cm.dataType}</span>
                      <span>{cm.rule}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bx" style={{ padding: '20px 22px' }}>
            <h2 className="t" style={{ marginBottom: 14 }}>Event trail</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {evt.trail.map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0B1F4B', marginTop: 5, flex: 'none' }} />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 500 }}>{step.label}</div>
                    <div className="m" style={{ fontSize: 12, color: '#5F6B7E' }}>{step.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  const filtered = auditEvents.filter((ev) => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      ev.id.toLowerCase().includes(q) ||
      ev.who.toLowerCase().includes(q) ||
      ev.summary.toLowerCase().includes(q) ||
      ev.target.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'All' || ev.status === statusFilter;
    return matchQ && matchStatus;
  });

  const selectedEvt = filtered.find((e) => e.id === selectedEventId) || filtered[0] || auditEvents[0];
  const verifyRows = simulateDiff ? VERIFICATION_DIFF_TABLES : VERIFICATION_BASELINE_TABLES;

  const handleRunVerify = async (diffMode) => {
    setVerifying(true);
    await maskLensService.verifyDatabaseIntegrity(diffMode);
    setVerifying(false);
    setSimulateDiff(diffMode);
    setTab('Verification');
    showToast(
      diffMode
        ? 'Verification found row count differences in 2 tables'
        : 'Verification passed — all baseline counts match',
      { type: diffMode ? 'warning' : 'success' }
    );
  };

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Audit &amp; Verification</h1>
          <div className="ml-page-sub">
            Immutable record of queries, policy changes, blocked attempts, and original-record integrity checks.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn sec"
            disabled={verifying}
            onClick={() => handleRunVerify(false)}
          >
            Run verification
          </button>
          <button
            type="button"
            className="btn sec"
            onClick={() => showToast('Exported audit_log_2026_12_14.csv')}
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="bx ml-kpi-4">
        <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
          <div className="lb">Total events (7d)</div>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>{1280 + auditEvents.length}</div>
        </div>
        <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
          <div className="lb">Masked queries</div>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>1,264</div>
        </div>
        <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
          <div className="lb">Rejected attempts</div>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#B42318' }}>
            {auditEvents.filter((e) => e.status === 'Rejected').length}
          </div>
        </div>
        <div style={{ padding: '18px 22px' }}>
          <div className="lb">Verification status</div>
          <div style={{ fontSize: 24, fontWeight: 600, marginTop: 6, color: simulateDiff ? '#B42318' : '#0F6A43' }}>
            {simulateDiff ? 'Differences found' : 'Passed'}
          </div>
        </div>
      </div>

      <div className="ml-tabs">
        {['Audit log', 'Verification'].map((t) => (
          <button
            key={t}
            type="button"
            className={`ml-tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Audit log' && (
        <>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 340 }}>
              <SearchIcon
                size={17}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#5F6B7E' }}
              />
              <input
                className="in"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search event ID, user, or summary..."
                style={{ paddingLeft: 38, height: 38 }}
              />
            </div>

            {['All', 'Allowed', 'Rejected', 'Updated'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={statusFilter === st ? 'btn pri' : 'btn sec'}
                style={{ height: 36, padding: '0 14px', fontSize: 13 }}
              >
                {st}
                {statusFilter === st && st !== 'All' ? ' ✕' : ''}
              </button>
            ))}
          </div>

          <div className="ml-grid-2-1">
            <div className="bx ml-table-scroll">
              <div style={{ minWidth: 580 }}>
                <div className="row rh" style={{ gridTemplateColumns: '.7fr 1fr 1.6fr .8fr .8fr' }}>
                  <span>ID</span><span>Who</span><span>Summary</span><span>Status</span><span>When</span>
                </div>
                {filtered.map((ev) => (
                  <div
                    key={ev.id}
                    className="row"
                    onClick={() => setSelectedEventId(ev.id)}
                    style={{
                      gridTemplateColumns: '.7fr 1fr 1.6fr .8fr .8fr',
                      cursor: 'pointer',
                      background: selectedEvt?.id === ev.id ? '#F4F7FC' : '#fff',
                    }}
                  >
                    <Link to={`/audit/${ev.id}`} className="m" onClick={(e) => e.stopPropagation()}>
                      {ev.id}
                    </Link>
                    <span style={{ fontWeight: 500 }}>{ev.who}</span>
                    <span>{ev.summary}</span>
                    <span><MaskBadge mode={ev.status} /></span>
                    <span style={{ color: '#5F6B7E' }}>{ev.when}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {selectedEvt && (
                <div className="bx" style={{ padding: '20px 22px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <h2 className="t">Event {selectedEvt.id}</h2>
                    <MaskBadge mode={selectedEvt.status} />
                  </div>
                  <div style={{ fontSize: 13.5, color: '#3B475C', marginBottom: 12 }}>
                    <b>{selectedEvt.who}</b> ({selectedEvt.role}) · {selectedEvt.when}
                  </div>
                  <div style={{ fontSize: 13, color: '#5F6B7E', marginBottom: 14 }}>{selectedEvt.summary}</div>
                  <Link to={`/audit/${selectedEvt.id}`}>Open full event trail →</Link>
                </div>
              )}

              <div className="bx" style={{ padding: '20px 22px' }}>
                <h2 className="t" style={{ marginBottom: 8 }}>Verify original records</h2>
                <div style={{ fontSize: 13.5, color: '#5F6B7E', marginBottom: 14, lineHeight: 1.5 }}>
                  Confirm database row counts and checksums match signed baselines with zero tampering.
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="btn pri" style={{ height: 34 }} onClick={() => handleRunVerify(false)}>
                    Check now
                  </button>
                  <button type="button" className="btn sec" style={{ height: 34 }} onClick={() => handleRunVerify(true)}>
                    Simulate mismatch (F4)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* F3 & F4 Verification Tab */}
      {tab === 'Verification' && (
        <>
          {simulateDiff ? (
            <div className="ml-banner-red">
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <AlertTriangleIcon size={18} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>Verification found differences in 2 tables</div>
                  <div style={{ fontSize: 13.5, marginTop: 2 }}>
                    Current row counts differ from signed baselines in <span className="m">public.accounts</span> and <span className="m">main.card_disputes_local</span>.
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn danger-btn"
                style={{ height: 34 }}
                onClick={() => showToast('Incident report filed with Security & DBA leadership')}
              >
                Report incident
              </button>
            </div>
          ) : (
            <div className="ml-banner-green">
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <CheckIcon size={18} />
                <span>
                  <b>Verification passed</b> · Baseline and current row counts match across all verified tables.
                </span>
              </div>
              <button type="button" className="btn sec" style={{ height: 32 }} onClick={() => handleRunVerify(true)}>
                Test difference alert (F4)
              </button>
            </div>
          )}

          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">Baseline vs. current record counts</h2>
            </div>
            <div style={{ minWidth: 620 }}>
              <div className="row rh" style={{ gridTemplateColumns: '1fr 1.3fr .9fr .9fr .9fr' }}>
                <span>Database</span><span>Table</span><span>Baseline rows</span><span>Current rows</span><span>Result</span>
              </div>
              {verifyRows.map((vr) => {
                const diff = vr.baselineRows !== vr.currentRows;
                return (
                  <div
                    key={vr.table}
                    className="row"
                    style={{
                      gridTemplateColumns: '1fr 1.3fr .9fr .9fr .9fr',
                      background: diff ? '#FEF6F5' : '#fff',
                    }}
                  >
                    <span>{vr.db}</span>
                    <span className="m" style={{ fontWeight: 600 }}>{vr.table}</span>
                    <span>{vr.baselineRows.toLocaleString()}</span>
                    <span style={{ fontWeight: diff ? 700 : 400, color: diff ? '#B42318' : '#0F1B33' }}>
                      {vr.currentRows.toLocaleString()}
                    </span>
                    <span>
                      <MaskBadge mode={vr.checksumMatch ? 'Completed' : 'Rejected'} />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
}


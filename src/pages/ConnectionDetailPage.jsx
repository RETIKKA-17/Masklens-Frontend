import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { Modal, StatusDot, Toggle, MaskBadge } from '../components/ui/SharedUI';
import { ArrowLeftIcon } from '../components/Icons';

// Implements ConnDetail.dc.html (Overview), B5 (Schemas & tables), B6 (Scan history), B7 (Settings)
export default function ConnectionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { connections, updateConnection, removeConnection } = useAppState();
  const { showToast } = useToast();

  const conn = connections.find((c) => c.id === id) || connections[0];
  const [tab, setTab] = useState('Overview');
  const [selectedSchema, setSelectedSchema] = useState(conn?.schemas?.[0]?.name || 'public');
  const [confirmRemove, setConfirmRemove] = useState(false);

  if (!conn) {
    return (
      <div className="bx" style={{ padding: 32, textAlign: 'center' }}>
        Connection not found. <button type="button" className="btn sec" onClick={() => navigate('/connections')}>Back to list</button>
      </div>
    );
  }

  const activeSchemaObj = conn.schemas.find((s) => s.name === selectedSchema) || conn.schemas[0];

  const handleRunScanNow = () => {
    const newScan = {
      id: `SCN-${Math.floor(415 + Math.random() * 80)}`,
      when: 'Just now',
      trigger: 'Manual (Rohan Mehta)',
      duration: '36s',
      found: `${conn.sensitiveCols} sensitive`,
      status: 'Completed',
    };
    updateConnection(conn.id, {
      lastScan: 'Just now',
      scans: [newScan, ...conn.scans],
    });
    showToast(`Scan started and completed for ${conn.name}`);
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button type="button" className="btn sec" style={{ height: 34, padding: '0 12px' }} onClick={() => navigate('/connections')}>
          <ArrowLeftIcon size={15} />
          <span>Connections</span>
        </button>
      </div>

      <div className="ml-page-head">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h1 className="ml-page-title" style={{ marginBottom: 0 }}>{conn.name}</h1>
            <span className="tech" style={{ background: conn.typeBg, color: conn.typeColor }}>{conn.type}</span>
            <StatusDot label={conn.status} color={conn.statusColor} />
          </div>
          <div className="ml-page-sub m" style={{ marginTop: 6 }}>
            {conn.host}:{conn.port} · {conn.database}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn sec" onClick={() => navigate(`/connections/${conn.id}/edit`)}>
            Edit
          </button>
          <button type="button" className="btn pri" onClick={handleRunScanNow}>
            Scan now
          </button>
        </div>
      </div>

      <div className="ml-tabs">
        {['Overview', 'Schemas and tables', 'Scan history', 'Settings'].map((t) => (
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

      {tab === 'Overview' && (
        <>
          <div className="bx ml-kpi-5">
            <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Tables</div>
              <div style={{ fontSize: 24, fontWeight: 600, marginTop: 4 }}>{conn.tables}</div>
            </div>
            <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Sensitive columns</div>
              <div style={{ fontSize: 24, fontWeight: 600, marginTop: 4 }}>{conn.sensitiveCols}</div>
            </div>
            <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Needs review</div>
              <div style={{ fontSize: 24, fontWeight: 600, marginTop: 4, color: '#92400E' }}>{conn.pendingReview}</div>
            </div>
            <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Avg response</div>
              <div style={{ fontSize: 24, fontWeight: 600, marginTop: 4 }}>{conn.responseMs} ms</div>
            </div>
            <div style={{ padding: '16px 20px' }}>
              <div className="lb">Last scan</div>
              <div style={{ fontSize: 16, fontWeight: 600, marginTop: 8 }}>{conn.lastScan}</div>
            </div>
          </div>

          <div className="ml-grid-1-1">
            <div className="bx" style={{ padding: '20px 24px' }}>
              <h2 className="t" style={{ marginBottom: 14 }}>Sensitive data found</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {conn.piiBreakdown.map((item) => {
                  const pct = Math.min(100, Math.round((item.count / Math.max(1, conn.sensitiveCols)) * 100));
                  return (
                    <div key={item.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 5 }}>
                        <span>{item.label}</span>
                        <b>{item.count} columns</b>
                      </div>
                      <div style={{ height: 8, background: '#EEF1F6', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: item.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bx" style={{ padding: '20px 24px' }}>
              <h2 className="t" style={{ marginBottom: 14 }}>Connection details</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: 10, fontSize: 13.5 }}>
                <span className="lb">Engine</span><span>{conn.type}</span>
                <span className="lb">Host</span><span className="m">{conn.host}</span>
                <span className="lb">Database</span><span className="m">{conn.database}</span>
                <span className="lb">Read-only user</span><span className="m">{conn.username}</span>
                <span className="lb">SSL / TLS</span><span>{conn.sslEnabled ? 'Enabled (TLS 1.3)' : 'Disabled (local file)'}</span>
                <span className="lb">Schedule</span><span>{conn.schedule}</span>
              </div>
            </div>
          </div>

          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">Recent scans</h2>
              <button type="button" onClick={() => setTab('Scan history')} style={{ border: 0, background: 'transparent', color: '#2457D6', fontWeight: 600, cursor: 'pointer' }}>
                View history
              </button>
            </div>
            <div style={{ minWidth: 560 }}>
              <div className="row rh" style={{ gridTemplateColumns: '.8fr 1fr 1.2fr .8fr 1.1fr .9fr' }}>
                <span>Scan ID</span><span>When</span><span>Trigger</span><span>Duration</span><span>Findings</span><span>Status</span>
              </div>
              {conn.scans.map((s) => (
                <div key={s.id} className="row" style={{ gridTemplateColumns: '.8fr 1fr 1.2fr .8fr 1.1fr .9fr' }}>
                  <span className="m">{s.id}</span>
                  <span>{s.when}</span>
                  <span>{s.trigger}</span>
                  <span>{s.duration}</span>
                  <span>{s.found}</span>
                  <span><MaskBadge mode={s.status} /></span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === 'Schemas and tables' && (
        <div className="ml-split-tree">
          <div className="bx" style={{ padding: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#5F6B7E', textTransform: 'uppercase', marginBottom: 8 }}>
              Schemas
            </div>
            {conn.schemas.map((sc) => (
              <button
                key={sc.name}
                type="button"
                onClick={() => setSelectedSchema(sc.name)}
                className={`nv ${selectedSchema === sc.name ? 'on' : ''}`}
                style={{ justifyContent: 'space-between', marginBottom: 4 }}
              >
                <span className="m">{sc.name}</span>
                <span className="kb">{sc.tables.length}</span>
              </button>
            ))}
          </div>

          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">Tables in <span className="m">{activeSchemaObj?.name}</span></h2>
            </div>
            <div style={{ minWidth: 520 }}>
              <div className="row rh" style={{ gridTemplateColumns: '1.5fr .8fr .8fr .9fr 110px' }}>
                <span>Table</span><span>Rows</span><span>Columns</span><span>Sensitive</span><span>Action</span>
              </div>
              {activeSchemaObj?.tables.map((tb) => (
                <div key={tb.name} className="row" style={{ gridTemplateColumns: '1.5fr .8fr .8fr .9fr 110px' }}>
                  <span className="m" style={{ fontWeight: 600 }}>{activeSchemaObj.name}.{tb.name}</span>
                  <span>{tb.rows}</span>
                  <span>{tb.columns}</span>
                  <span>{tb.sensitive} PII</span>
                  <button
                    type="button"
                    className="btn sec"
                    style={{ height: 30, padding: '0 10px', fontSize: 12.5 }}
                    onClick={() => navigate(`/discovery?conn=${conn.id}`)}
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'Scan history' && (
        <div className="ml-grid-2-1">
          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">Scan history</h2>
            </div>
            <div style={{ minWidth: 520 }}>
              <div className="row rh" style={{ gridTemplateColumns: '.8fr 1fr 1.2fr .8fr 1fr .9fr' }}>
                <span>ID</span><span>When</span><span>Trigger</span><span>Duration</span><span>Result</span><span>Status</span>
              </div>
              {conn.scans.map((s) => (
                <div key={s.id} className="row" style={{ gridTemplateColumns: '.8fr 1fr 1.2fr .8fr 1fr .9fr' }}>
                  <span className="m">{s.id}</span>
                  <span>{s.when}</span>
                  <span>{s.trigger}</span>
                  <span>{s.duration}</span>
                  <span>{s.found}</span>
                  <span><MaskBadge mode={s.status} /></span>
                </div>
              ))}
            </div>
          </div>

          <div className="bx" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 className="t">Scan schedule</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Automatic scheduled scans</span>
              <Toggle
                checked={conn.autoScan}
                onChange={(val) => {
                  updateConnection(conn.id, { autoScan: val });
                  showToast(val ? 'Scheduled scans enabled' : 'Scheduled scans paused');
                }}
                label="Automatic scheduled scans"
              />
            </div>
            <div>
              <label className="fl" htmlFor="sched-freq">Frequency</label>
              <select
                id="sched-freq"
                className="in sel-native"
                value={conn.schedule}
                onChange={(e) => {
                  updateConnection(conn.id, { schedule: e.target.value });
                  showToast(`Scan schedule updated to ${e.target.value}`);
                }}
              >
                <option value="Daily at 02:00">Daily at 02:00</option>
                <option value="Daily at 03:00">Daily at 03:00</option>
                <option value="Weekly (Sunday)">Weekly (Sunday)</option>
                <option value="Manual only">Manual only</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {tab === 'Settings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 720 }}>
          <div className="bx" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 className="t">General &amp; SSL</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 500 }}>Enforce SSL encryption</div>
                <div style={{ fontSize: 12.5, color: '#5F6B7E' }}>Require verified certificate for metadata scans</div>
              </div>
              <Toggle
                checked={conn.sslEnabled}
                onChange={(v) => {
                  updateConnection(conn.id, { sslEnabled: v });
                  showToast('Updated SSL requirement');
                }}
                label="Enforce SSL encryption"
              />
            </div>
          </div>

          <div className="bx" style={{ padding: '20px 24px', borderColor: '#F0B8B3', background: '#FEF6F5' }}>
            <h2 className="t" style={{ color: '#B42318', marginBottom: 6 }}>Danger zone — Remove connection</h2>
            <div style={{ fontSize: 13.5, color: '#911B12', marginBottom: 14 }}>
              Removing <b>{conn.name}</b> stops future discovery scans. Historical audit records are retained for 90 days.
            </div>
            <button type="button" className="btn danger-btn" onClick={() => setConfirmRemove(true)}>
              Remove {conn.name}
            </button>
          </div>
        </div>
      )}

      <Modal
        open={confirmRemove}
        onClose={() => setConfirmRemove(false)}
        title={`Remove ${conn.name}?`}
        footer={
          <>
            <button type="button" className="btn sec" onClick={() => setConfirmRemove(false)}>Cancel</button>
            <button
              type="button"
              className="btn danger-btn"
              onClick={() => {
                removeConnection(conn.id);
                setConfirmRemove(false);
                showToast(`${conn.name} removed`);
                navigate('/connections');
              }}
            >
              Remove connection
            </button>
          </>
        }
      >
        Are you sure you want to remove <b>{conn.name}</b> from active database connections?
      </Modal>
    </>
  );
}


import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { APPROVED_DATASETS, simulateSqlExecution } from '../data/mockQueries';
import { maskLensService } from '../services/api';
import { MaskBadge, Modal } from '../components/ui/SharedUI';
import { PlayIcon, LockIcon, AlertTriangleIcon, SearchIcon } from '../components/Icons';

// Implements Query.dc.html, E3 (Syntax error), E4 (Non-SELECT blocked), E5 (History & Saved), E6 (Column blocked)
export default function QueryWorkspacePage() {
  const { currentUser, roleId } = useAuth();
  const { queryHistory, setQueryHistory, savedQueries, setSavedQueries, createAccessRequest, appendAudit } = useAppState();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const initialDs = searchParams.get('dataset') || 'customer_analytics';
  const [tab, setTab] = useState('Editor');
  const [selectedDsName, setSelectedDsName] = useState(initialDs);
  const [sql, setSql] = useState(
    `SELECT customer_ref, branch_code, age_band, account_tier, monthly_txn_count\nFROM reporting.${initialDs}\nWHERE branch_code = 'CHN001'\nORDER BY monthly_txn_count DESC\nLIMIT 50;`
  );
  const [running, setRunning] = useState(false);
  const [resultFilter, setResultFilter] = useState('');
  const [execState, setExecState] = useState(() => ({
    mode: 'simulated',
    ...simulateSqlExecution(
      `SELECT customer_ref, branch_code, age_band, account_tier, monthly_txn_count FROM reporting.${initialDs} WHERE branch_code = 'CHN001' LIMIT 50;`
    ),
  }));

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestReason, setRequestReason] = useState('Cohort check for customer retention analysis');
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');

  const selectedDataset =
    APPROVED_DATASETS.find((d) => d.name === selectedDsName) || APPROVED_DATASETS[0];

  const handleExecute = async (overrideSql) => {
    const queryToRun = typeof overrideSql === 'string' ? overrideSql : sql;
    setRunning(true);
    const { data, mode } = await maskLensService.executeSqlQuery(queryToRun, roleId, simulateSqlExecution);
    setRunning(false);
    setExecState({ ...data, mode });

    const evtId = `Q-${Math.floor(20482 + Math.random() * 500)}`;
    setQueryHistory((prev) => [
      {
        id: evtId,
        sql: queryToRun,
        when: 'Just now',
        duration: `${data.durationMs || 18} ms`,
        rows: data.ok ? data.rows.length : 0,
        status: data.ok ? 'Masked' : 'Blocked',
        dataset: data.dataset || selectedDsName,
        error: data.ok ? undefined : data.title,
      },
      ...prev,
    ]);

    appendAudit({
      id: evtId,
      type: data.ok ? 'Query' : 'Rejected',
      who: currentUser.userName,
      role: currentUser.label,
      target: `reporting.${data.dataset || selectedDsName}`,
      summary: data.ok
        ? `Ran SELECT query (${data.rows.length} masked rows)`
        : `${data.title}: ${queryToRun.slice(0, 48)}`,
      maskingApplied: data.ok ? 'Dynamic role masking' : 'Blocked before execution',
      status: data.ok ? 'Allowed' : 'Rejected',
      sql: queryToRun,
      rowsReturned: data.ok ? data.rows.length : 0,
      durationMs: data.durationMs || 12,
    });
  };

  const filteredRows = useMemo(() => {
    if (!execState?.ok) return [];
    const q = resultFilter.trim().toLowerCase();
    if (!q) return execState.rows;
    return execState.rows.filter((r) =>
      Object.values(r).some((v) => String(v).toLowerCase().includes(q))
    );
  }, [execState, resultFilter]);

  const lineCount = Math.max(5, sql.split('\n').length);

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Query Workspace</h1>
          <div className="ml-page-sub">
            Run read-only SQL queries on approved datasets. Sensitive fields are automatically masked for <b>{currentUser.label}</b>.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn sec"
            onClick={() => {
              setSaveTitle(`Query ${savedQueries.length + 1}`);
              setSaveModalOpen(true);
            }}
          >
            Save query
          </button>
          <button
            type="button"
            className="btn pri"
            disabled={running}
            onClick={() => handleExecute()}
          >
            <PlayIcon size={14} />
            <span>{running ? 'Running...' : 'Run query'}</span>
          </button>
        </div>
      </div>

      {/* Mode note */}
      <div className="ml-banner-info" style={{ padding: '10px 16px' }}>
        <span>
          <b>Simulated query runner</b> active (no live database backend connected). All policy masking, syntax checks, and write guards run deterministically.
        </span>
        <span className="tech" style={{ background: '#F3F0FF', color: '#5B21B6' }}>Masking active</span>
      </div>

      <div className="ml-tabs">
        {['Editor', `History (${queryHistory.length})`, `Saved queries (${savedQueries.length})`].map((label) => {
          const key = label.split(' ')[0];
          return (
            <button
              key={key}
              type="button"
              className={`ml-tab ${tab === key ? 'active' : ''}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          );
        })}
      </div>

      {tab === 'Editor' && (
        <div className="ml-split-tree">
          {/* Left Dataset & Column Explorer */}
          <div className="bx" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#5F6B7E', textTransform: 'uppercase' }}>
              Approved Datasets
            </div>
            <select
              className="in sel-native"
              style={{ height: 36 }}
              value={selectedDsName}
              onChange={(e) => setSelectedDsName(e.target.value)}
            >
              {APPROVED_DATASETS.map((d) => (
                <option key={d.id} value={d.name}>{d.schema}.{d.name}</option>
              ))}
            </select>

            <div style={{ fontSize: 12, fontWeight: 700, color: '#5F6B7E', textTransform: 'uppercase', marginTop: 4 }}>
              Columns ({selectedDataset.columns.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {selectedDataset.columns.map((col) => (
                <button
                  key={col.name}
                  type="button"
                  onClick={() => setSql((s) => (s.includes(col.name) ? s : s.replace('SELECT ', `SELECT ${col.name}, `)))}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '6px 8px',
                    borderRadius: 6,
                    border: 0,
                    background: '#F8FAFC',
                    cursor: 'pointer',
                    fontSize: 12.5,
                    textAlign: 'left',
                  }}
                  title={`Click to insert ${col.name}`}
                >
                  <span className="m" style={{ color: col.access === 'Blocked' ? '#B42318' : '#0F1B33' }}>
                    {col.name}
                  </span>
                  {col.access === 'Blocked' ? (
                    <LockIcon size={13} style={{ color: '#B42318' }} />
                  ) : (
                    <MaskBadge mode={col.access} />
                  )}
                </button>
              ))}
            </div>

            <div style={{ borderTop: '1px solid #EEF1F6', paddingTop: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#5F6B7E', marginBottom: 6 }}>
                Test guardrails
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button
                  type="button"
                  className="btn sec"
                  style={{ height: 30, fontSize: 12, justifyContent: 'flex-start' }}
                  onClick={() => {
                    const q = 'SELECT customer_ref, aadhaar_no FROM reporting.customer_analytics LIMIT 10;';
                    setSql(q);
                    handleExecute(q);
                  }}
                >
                  Test blocked column (E6)
                </button>
                <button
                  type="button"
                  className="btn sec"
                  style={{ height: 30, fontSize: 12, justifyContent: 'flex-start' }}
                  onClick={() => {
                    const q = "SELEC customer_ref\nWHERE branch_code = 'CHN001';";
                    setSql(q);
                    handleExecute(q);
                  }}
                >
                  Test syntax error (E3)
                </button>
                <button
                  type="button"
                  className="btn sec"
                  style={{ height: 30, fontSize: 12, justifyContent: 'flex-start' }}
                  onClick={() => {
                    const q = "UPDATE reporting.customer_analytics SET city = 'Delhi' WHERE branch_code = 'CHN001';";
                    setSql(q);
                    handleExecute(q);
                  }}
                >
                  Test write statement block (E4)
                </button>
              </div>
            </div>
          </div>

          {/* Right Editor + Results Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
            <div className="bx" style={{ overflow: 'hidden' }}>
              <div
                style={{
                  padding: '10px 16px',
                  borderBottom: '1px solid #EEF1F6',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: '#F8FAFC',
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 600, color: '#5F6B7E' }}>
                  SQL Editor · Read-only SELECT
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn sec"
                    style={{ height: 30, padding: '0 10px', fontSize: 12.5 }}
                    onClick={() => setSql('')}
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    className="btn pri"
                    style={{ height: 30, padding: '0 12px', fontSize: 12.5 }}
                    disabled={running}
                    onClick={() => handleExecute()}
                  >
                    Run
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', background: '#fff' }}>
                <div
                  aria-hidden="true"
                  className="m"
                  style={{
                    padding: '14px 10px',
                    background: '#F8FAFC',
                    borderRight: '1px solid #EEF1F6',
                    color: '#6B778B',
                    textAlign: 'right',
                    userSelect: 'none',
                    lineHeight: '22px',
                    minWidth: 40,
                  }}
                >
                  {Array.from({ length: lineCount }, (_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>
                <textarea
                  value={sql}
                  onChange={(e) => setSql(e.target.value)}
                  rows={Math.max(5, lineCount)}
                  aria-label="SQL query editor"
                  className="m"
                  style={{
                    flex: 1,
                    border: 0,
                    outline: 0,
                    padding: '14px 16px',
                    fontSize: 13.5,
                    lineHeight: '22px',
                    color: '#0F1B33',
                    resize: 'vertical',
                    width: '100%',
                  }}
                />
              </div>
            </div>

            {/* E3 / E4 / E6 Error Banner States */}
            {execState && !execState.ok && (
              <div className="ml-banner-red" style={{ flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}>
                    <AlertTriangleIcon size={18} />
                    <span>{execState.title}</span>
                  </div>
                  {execState.errorType === 'column_blocked' && (
                    <button
                      type="button"
                      className="btn sec"
                      style={{ height: 32, padding: '0 12px' }}
                      onClick={() => setRequestModalOpen(true)}
                    >
                      Request access
                    </button>
                  )}
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.5 }}>{execState.message}</div>
                {execState.auditNote && (
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{execState.auditNote}</div>
                )}
              </div>
            )}

            {/* Results Table */}
            {execState?.ok && (
              <div className="bx ml-table-scroll">
                <div
                  className="hd"
                  style={{
                    paddingBottom: 12,
                    flexWrap: 'wrap',
                    gap: 10,
                    background: '#fff',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h2 className="t">Results ({filteredRows.length} rows)</h2>
                    <span className="tech" style={{ background: '#F3F0FF', color: '#5B21B6' }}>
                      Hashed &amp; Partial masking applied
                    </span>
                    <span style={{ fontSize: 12.5, color: '#5F6B7E' }}>{execState.durationMs} ms</span>
                  </div>
                  <div style={{ position: 'relative', width: 220 }}>
                    <SearchIcon
                      size={15}
                      style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#5F6B7E' }}
                    />
                    <input
                      className="in"
                      value={resultFilter}
                      onChange={(e) => setResultFilter(e.target.value)}
                      placeholder="Filter results..."
                      style={{ height: 34, paddingLeft: 32, fontSize: 13 }}
                    />
                  </div>
                </div>

                <div style={{ minWidth: 620 }}>
                  <div
                    className="row rh"
                    style={{ gridTemplateColumns: `repeat(${execState.columns.length}, 1fr)` }}
                  >
                    {execState.columns.map((col) => (
                      <span key={col} className="m">{col}</span>
                    ))}
                  </div>
                  {filteredRows.length === 0 ? (
                    <div style={{ padding: '24px 22px', textAlign: 'center', color: '#5F6B7E' }}>
                      No rows match "{resultFilter}".
                    </div>
                  ) : (
                    filteredRows.map((row, idx) => (
                      <div
                        key={idx}
                        className="row"
                        style={{ gridTemplateColumns: `repeat(${execState.columns.length}, 1fr)` }}
                      >
                        {execState.columns.map((col) => {
                          const isHashed = col.endsWith('_ref');
                          return (
                            <span
                              key={col}
                              className={isHashed ? 'm' : ''}
                              style={
                                isHashed
                                  ? { color: '#5B21B6', fontWeight: 600 }
                                  : undefined
                              }
                            >
                              {row[col]}
                            </span>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* E5 History Tab */}
      {tab === 'History' && (
        <div className="bx ml-table-scroll">
          <div className="hd" style={{ paddingBottom: 12 }}>
            <h2 className="t">Query history</h2>
          </div>
          <div style={{ minWidth: 660 }}>
            <div className="row rh" style={{ gridTemplateColumns: '.7fr 2fr .8fr .8fr .8fr 110px' }}>
              <span>ID</span><span>SQL</span><span>Rows</span><span>Time</span><span>Status</span><span>Action</span>
            </div>
            {queryHistory.map((qh) => (
              <div key={qh.id} className="row" style={{ gridTemplateColumns: '.7fr 2fr .8fr .8fr .8fr 110px' }}>
                <span className="m">{qh.id}</span>
                <span className="m" style={{ fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {qh.sql}
                </span>
                <span>{qh.rows}</span>
                <span style={{ color: '#5F6B7E' }}>{qh.when}</span>
                <span><MaskBadge mode={qh.status} /></span>
                <button
                  type="button"
                  className="btn sec"
                  style={{ height: 30, padding: '0 10px', fontSize: 12.5 }}
                  onClick={() => {
                    setSql(qh.sql);
                    setTab('Editor');
                    handleExecute(qh.sql);
                  }}
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* E5 Saved Queries Tab */}
      {tab === 'Saved' && (
        <div className="bx ml-table-scroll">
          <div className="hd" style={{ paddingBottom: 12 }}>
            <h2 className="t">Saved queries</h2>
          </div>
          <div style={{ minWidth: 600 }}>
            <div className="row rh" style={{ gridTemplateColumns: '1.2fr 2fr .8fr 110px' }}>
              <span>Name</span><span>SQL</span><span>Updated</span><span>Action</span>
            </div>
            {savedQueries.map((sq) => (
              <div key={sq.id} className="row" style={{ gridTemplateColumns: '1.2fr 2fr .8fr 110px' }}>
                <span style={{ fontWeight: 600 }}>{sq.name}</span>
                <span className="m" style={{ fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {sq.sql}
                </span>
                <span style={{ color: '#5F6B7E' }}>{sq.updated}</span>
                <button
                  type="button"
                  className="btn sec"
                  style={{ height: 30, padding: '0 10px', fontSize: 12.5 }}
                  onClick={() => {
                    setSql(sq.sql);
                    setTab('Editor');
                    handleExecute(sq.sql);
                  }}
                >
                  Load
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Request Access Modal */}
      <Modal
        open={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        title={`Request access to ${execState?.column || 'column'}`}
        subtitle="Security Administrator reviews every time-limited request."
        footer={
          <>
            <button type="button" className="btn sec" onClick={() => setRequestModalOpen(false)}>Cancel</button>
            <button
              type="button"
              className="btn pri"
              onClick={() => {
                createAccessRequest({
                  requestedBy: currentUser.userName,
                  role: currentUser.label,
                  target: `${selectedDsName}.${execState?.column || 'aadhaar_no'} · 30 days`,
                  reason: requestReason,
                  duration: '30 days',
                });
                setRequestModalOpen(false);
                showToast('Access request submitted to Security Administrator');
              }}
            >
              Submit request
            </button>
          </>
        }
      >
        <div>
          <label className="fl" htmlFor="req-reason">Business justification</label>
          <textarea
            id="req-reason"
            className="ta"
            rows={3}
            value={requestReason}
            onChange={(e) => setRequestReason(e.target.value)}
          />
        </div>
      </Modal>

      {/* Save Query Modal */}
      <Modal
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        title="Save query"
        footer={
          <>
            <button type="button" className="btn sec" onClick={() => setSaveModalOpen(false)}>Cancel</button>
            <button
              type="button"
              className="btn pri"
              onClick={() => {
                if (!saveTitle.trim()) return;
                setSavedQueries((prev) => [
                  { id: `sq-${Date.now()}`, name: saveTitle.trim(), sql, updated: 'Just now' },
                  ...prev,
                ]);
                setSaveModalOpen(false);
                showToast(`Saved "${saveTitle.trim()}"`);
              }}
            >
              Save
            </button>
          </>
        }
      >
        <label className="fl" htmlFor="sq-name">Query title</label>
        <input id="sq-name" className="in" value={saveTitle} onChange={(e) => setSaveTitle(e.target.value)} />
      </Modal>
    </>
  );
}


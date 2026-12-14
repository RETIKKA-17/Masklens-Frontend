import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { DISCOVERY_TABLES, SCAN_NEW_COLUMNS } from '../data/mockDiscovery';
import { MaskBadge } from '../components/ui/SharedUI';
import { ArrowLeftIcon, CheckIcon, CompassIcon, LockIcon } from '../components/Icons';

// Implements Discovery.dc.html, C1 (Empty), C2 (Scanning progress), C3 (Results summary), TableDetail, C4 (Column detail)
export default function DiscoveryPage() {
  const { connections } = useAppState();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const initialConn = searchParams.get('conn') || connections[0]?.id || 'conn-core';
  const [selectedConnId, setSelectedConnId] = useState(initialConn);
  const [viewMode, setViewMode] = useState('tree'); // 'tree' | 'empty' | 'scanning' | 'summary' | 'table' | 'column'
  const [selectedTableId, setSelectedTableId] = useState(DISCOVERY_TABLES[0].id);
  const [selectedColumnName, setSelectedColumnName] = useState('aadhaar_no');
  const [tableTab, setTableTab] = useState('Columns');
  const [scanProgress, setScanProgress] = useState(62);

  const selectedConn = connections.find((c) => c.id === selectedConnId) || connections[0];
  const tablesForDb = DISCOVERY_TABLES.filter((t) => t.connId === selectedConnId);
  const activeTable =
    DISCOVERY_TABLES.find((t) => t.id === selectedTableId) ||
    tablesForDb[0] ||
    DISCOVERY_TABLES[0];
  const activeColumn =
    activeTable.columns.find((c) => c.name === selectedColumnName) || activeTable.columns[0];

  // Auto-advance scan animation when in 'scanning' mode (C2)
  useEffect(() => {
    if (viewMode !== 'scanning') return;
    if (scanProgress >= 100) {
      const t = setTimeout(() => {
        setViewMode('summary');
        showToast(`Scan finished for ${selectedConn?.name || 'database'}`);
      }, 650);
      return () => clearTimeout(t);
    }
    const timer = setTimeout(() => {
      setScanProgress((p) => Math.min(100, p + 12));
    }, 550);
    return () => clearTimeout(timer);
  }, [viewMode, scanProgress, selectedConn, showToast]);

  const startScan = () => {
    setScanProgress(24);
    setViewMode('scanning');
  };

  const scanSteps = [
    { label: 'Connect with read-only account', threshold: 15 },
    { label: 'Load schema and table list', threshold: 30 },
    { label: 'Check column names against PII rules', threshold: 50 },
    { label: 'Sample non-identifying pattern checksums', threshold: 68 },
    { label: 'Score detection confidence', threshold: 86 },
    { label: 'Prepare Security Admin approval queue', threshold: 100 },
  ];

  // C4: Column Detail View
  if (viewMode === 'column') {
    return (
      <>
        <div>
          <button
            type="button"
            className="btn sec"
            style={{ height: 34, padding: '0 12px' }}
            onClick={() => setViewMode('table')}
          >
            <ArrowLeftIcon size={15} />
            <span>Back to {activeTable.schema}.{activeTable.table}</span>
          </button>
        </div>

        <div className="ml-page-head">
          <div>
            <h1 className="ml-page-title m">{activeColumn.name}</h1>
            <div className="ml-page-sub">
              {activeTable.dbName} · <span className="m">{activeTable.schema}.{activeTable.table}</span> · Type: <span className="m">{activeColumn.dataType}</span>
            </div>
          </div>
          <MaskBadge mode={activeColumn.status} />
        </div>

        <div className="ml-grid-2-1">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="bx" style={{ padding: '20px 24px' }}>
              <h2 className="t" style={{ marginBottom: 12 }}>
                Why MaskLens thinks this is {activeColumn.detectedAs} ({activeColumn.confidence}%)
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {activeColumn.evidence.map((ev, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13.5 }}>
                    <span
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: '#E9F7EF',
                        color: '#0F6A43',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flex: 'none',
                        marginTop: 1,
                      }}
                    >
                      <CheckIcon size={12} />
                    </span>
                    <span>{ev}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bx ml-table-scroll">
              <div className="hd" style={{ paddingBottom: 12 }}>
                <h2 className="t">How each role sees it</h2>
              </div>
              <div style={{ minWidth: 460 }}>
                <div className="row rh" style={{ gridTemplateColumns: '1.2fr .9fr 1.4fr' }}>
                  <span>Role</span><span>Rule</span><span>Preview format</span>
                </div>
                {[
                  { role: 'Teller', rule: 'Partial', preview: 'XXXX-XXXX-9012' },
                  { role: 'Customer Service Officer', rule: 'Redacted', preview: '••••••••' },
                  { role: 'Branch Manager', rule: 'Redacted', preview: '••••••••' },
                  { role: 'Data Analyst', rule: 'Hashed', preview: 'sha256:9b40…3e7c' },
                  { role: 'DBA', rule: 'Redacted', preview: 'Hidden in MaskLens' },
                ].map((r) => (
                  <div key={r.role} className="row" style={{ gridTemplateColumns: '1.2fr .9fr 1.4fr' }}>
                    <span style={{ fontWeight: 500 }}>{r.role}</span>
                    <span><MaskBadge mode={r.rule} /></span>
                    <span className="m" style={{ color: '#3B475C' }}>{r.preview}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bx" style={{ padding: '20px 22px' }}>
            <h2 className="t" style={{ marginBottom: 12 }}>Column history</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13.5 }}>
              <div>
                <div style={{ fontWeight: 600 }}>Detected in scan SCN-409</div>
                <div style={{ color: '#5F6B7E', fontSize: 12.5 }}>Today 10:15 · {activeColumn.confidence}% confidence</div>
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>Queued for Security Admin</div>
                <div style={{ color: '#5F6B7E', fontSize: 12.5 }}>Auto-redacted until classification is approved</div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // TableDetail View
  if (viewMode === 'table') {
    return (
      <>
        <div>
          <button
            type="button"
            className="btn sec"
            style={{ height: 34, padding: '0 12px' }}
            onClick={() => setViewMode('tree')}
          >
            <ArrowLeftIcon size={15} />
            <span>Back to Data Discovery</span>
          </button>
        </div>

        <div className="ml-page-head">
          <div>
            <h1 className="ml-page-title m">{activeTable.schema}.{activeTable.table}</h1>
            <div className="ml-page-sub">
              {activeTable.dbName} · {activeTable.rowsCount} rows · {activeTable.columns.length} columns
            </div>
          </div>
          <button type="button" className="btn sec" onClick={startScan}>
            Rescan table
          </button>
        </div>

        <div className="ml-tabs">
          {['Columns', 'Masked sample', 'Policies that apply'].map((t) => (
            <button
              key={t}
              type="button"
              className={`ml-tab ${tableTab === t ? 'active' : ''}`}
              onClick={() => setTableTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="ml-grid-2-1">
          <div className="bx ml-table-scroll">
            {tableTab === 'Columns' && (
              <div style={{ minWidth: 540 }}>
                <div className="row rh" style={{ gridTemplateColumns: '1.3fr .9fr 1fr .8fr 1fr' }}>
                  <span>Column</span><span>SQL Type</span><span>Detected as</span><span>Confidence</span><span>Status</span>
                </div>
                {activeTable.columns.map((col) => (
                  <div
                    key={col.name}
                    className="row"
                    style={{
                      gridTemplateColumns: '1.3fr .9fr 1fr .8fr 1fr',
                      background: col.status === 'Needs review' ? '#FFFBF0' : '#fff',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedColumnName(col.name);
                        setViewMode('column');
                      }}
                      className="m"
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: '#2457D6',
                        fontWeight: 600,
                        textAlign: 'left',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      {col.name}
                    </button>
                    <span className="m" style={{ color: '#5F6B7E' }}>{col.dataType}</span>
                    <span>{col.detectedAs}</span>
                    <span>{col.confidence}%</span>
                    <span><MaskBadge mode={col.status} /></span>
                  </div>
                ))}
              </div>
            )}

            {tableTab === 'Masked sample' && (
              <div style={{ padding: '28px 24px', textAlign: 'center' }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: '#EEF1F6',
                    color: '#0B1F4B',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 10,
                  }}
                >
                  <LockIcon size={20} />
                </div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>Sample values are hidden for DBA</div>
                <div style={{ fontSize: 13.5, color: '#5F6B7E', marginTop: 6, maxWidth: 420, marginInline: 'auto' }}>
                  DBAs inspect schema structure, data types, and confidence scores without accessing customer records.
                </div>
              </div>
            )}

            {tableTab === 'Policies that apply' && (
              <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontWeight: 600 }}>Active bank-wide policies covering {activeTable.table}</div>
                <div style={{ fontSize: 13.5, color: '#3B475C' }}>• Aadhaar → Partial for Teller, Hashed for Analyst, Redacted for others</div>
                <div style={{ fontSize: 13.5, color: '#3B475C' }}>• Card number → Partial for Teller, Redacted for all other roles</div>
                <div style={{ fontSize: 13.5, color: '#3B475C' }}>• Unclassified columns (`dob`) → Auto-Redacted until classified</div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="bx" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, marginBottom: 6 }}>
                <LockIcon size={16} />
                <span>Sample values are hidden</span>
              </div>
              <div style={{ fontSize: 13, color: '#5F6B7E', lineHeight: 1.5 }}>
                Your DBA role has structure-only access. Click any column name to view classification evidence.
              </div>
            </div>
            <div className="ml-banner-amber" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
              <b>1 unclassified column (`dob`)</b>
              <span>Security Admin review is required before this column is available in masked reports.</span>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Data Discovery</h1>
          <div className="ml-page-sub">
            Scan connected schemas to automatically locate Aadhaar, PAN, emails, phones, and payment cards.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select
            className="sel-native"
            value={selectedConnId}
            onChange={(e) => setSelectedConnId(e.target.value)}
            aria-label="Select database connection"
          >
            {connections.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.type})</option>
            ))}
          </select>
          <button type="button" className="btn sec" onClick={() => setViewMode(viewMode === 'empty' ? 'tree' : 'empty')}>
            {viewMode === 'empty' ? 'Show scanned view' : 'Preview unscanned state'}
          </button>
          <button type="button" className="btn pri" onClick={startScan}>
            Scan now
          </button>
        </div>
      </div>

      {/* C1 Empty Not Scanned Yet State */}
      {viewMode === 'empty' && (
        <div className="bx" style={{ padding: '48px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 50, height: 50, borderRadius: 12, background: '#EAF0FB', color: '#0B1F4B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CompassIcon size={24} />
          </div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{selectedConn?.name} has not been scanned yet</h2>
          <div style={{ fontSize: 14, color: '#5F6B7E', maxWidth: 440 }}>
            Run an initial schema scan to discover PII columns and populate the Security Admin approval queue.
          </div>
          <button type="button" className="btn pri" onClick={startScan}>
            Start initial scan
          </button>
        </div>
      )}

      {/* C2 Scan In Progress */}
      {viewMode === 'scanning' && (
        <div className="ml-grid-2-1">
          <div className="bx" style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 className="t" style={{ fontSize: 17 }}>Scanning {selectedConn?.name}...</h2>
                <div style={{ fontSize: 13, color: '#5F6B7E', marginTop: 3 }}>Reading schema metadata and running pattern rules</div>
              </div>
              <span style={{ fontSize: 20, fontWeight: 700, color: '#0B1F4B' }}>{scanProgress}%</span>
            </div>

            <div style={{ height: 10, borderRadius: 5, background: '#EEF1F6', overflow: 'hidden' }}>
              <div style={{ width: `${scanProgress}%`, height: '100%', background: '#0E7C73', transition: 'width 0.35s ease' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {scanSteps.map((st) => {
                const done = scanProgress >= st.threshold;
                return (
                  <div key={st.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, color: done ? '#0F1B33' : '#6B778B' }}>
                    <span
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: done ? '#E9F7EF' : '#EEF1F6',
                        color: done ? '#0F6A43' : '#6B778B',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {done ? '✓' : '·'}
                    </span>
                    <span style={{ fontWeight: done ? 600 : 400 }}>{st.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bx" style={{ padding: '20px 22px' }}>
            <h2 className="t" style={{ marginBottom: 12 }}>Found so far</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tables inspected</span><b>{Math.round((scanProgress / 100) * (selectedConn?.tables || 74))}</b></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Aadhaar candidates</span><b>5</b></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>PAN candidates</span><b>4</b></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Email / Phone</span><b>11</b></div>
            </div>
          </div>
        </div>
      )}

      {/* C3 Scan Results Summary */}
      {viewMode === 'summary' && (
        <>
          <div className="ml-banner-amber">
            <span>
              <b>5 new or changed columns</b> need Security Admin classification before analysts or tellers can reference them.
            </span>
            <button type="button" className="btn sec" style={{ height: 32, padding: '0 12px' }} onClick={() => setViewMode('tree')}>
              Browse all tables
            </button>
          </div>

          <div className="bx ml-kpi-4">
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Tables scanned</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>{selectedConn?.tables || 74}</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Sensitive columns</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>{selectedConn?.sensitiveCols || 42}</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Needs review</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#92400E' }}>{SCAN_NEW_COLUMNS.length}</div>
            </div>
            <div style={{ padding: '18px 22px' }}>
              <div className="lb">Scan duration</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>36s</div>
            </div>
          </div>

          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">New since the last scan</h2>
            </div>
            <div style={{ minWidth: 620 }}>
              <div className="row rh" style={{ gridTemplateColumns: '1fr 1.2fr 1fr .9fr .8fr .9fr' }}>
                <span>Database</span><span>Table</span><span>Column</span><span>Detected as</span><span>Confidence</span><span>Status</span>
              </div>
              {SCAN_NEW_COLUMNS.map((nc) => (
                <div key={`${nc.table}-${nc.column}`} className="row" style={{ gridTemplateColumns: '1fr 1.2fr 1fr .9fr .8fr .9fr', background: '#FFFBF0' }}>
                  <span>{nc.db}</span>
                  <span className="m">{nc.table}</span>
                  <span className="m" style={{ fontWeight: 600 }}>{nc.column}</span>
                  <span>{nc.detectedAs}</span>
                  <span>{nc.confidence}</span>
                  <span><MaskBadge mode={nc.status} /></span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Default Discovery Tree + Column Inspector (Discovery.dc.html) */}
      {viewMode === 'tree' && (
        <>
          <div className="ml-banner-green">
            <span>
              Last scan completed for <b>{selectedConn?.name}</b> ({selectedConn?.lastScan}) · Sample customer values remain hidden for DBA.
            </span>
            <button type="button" className="btn sec" style={{ height: 30, padding: '0 10px', fontSize: 12.5 }} onClick={() => setViewMode('summary')}>
              View scan summary
            </button>
          </div>

          <div className="bx ml-kpi-4">
            <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Tables scanned</div>
              <div style={{ fontSize: 26, fontWeight: 600, marginTop: 4 }}>{selectedConn?.tables || 74}</div>
            </div>
            <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Sensitive columns</div>
              <div style={{ fontSize: 26, fontWeight: 600, marginTop: 4 }}>{selectedConn?.sensitiveCols || 42}</div>
            </div>
            <div style={{ padding: '16px 20px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Needs review</div>
              <div style={{ fontSize: 26, fontWeight: 600, marginTop: 4, color: '#92400E' }}>
                {activeTable.columns.filter((c) => c.status === 'Needs review').length}
              </div>
            </div>
            <div style={{ padding: '16px 20px' }}>
              <div className="lb">Top PII types</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                <span className="tech badge-blue">Aadhaar</span>
                <span className="tech badge-partial">PAN</span>
                <span className="tech badge-full">Email</span>
              </div>
            </div>
          </div>

          <div className="ml-split-tree">
            <div className="bx" style={{ padding: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#5F6B7E', textTransform: 'uppercase', marginBottom: 8 }}>
                Tables ({DISCOVERY_TABLES.length})
              </div>
              {DISCOVERY_TABLES.map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  onClick={() => setSelectedTableId(tb.id)}
                  className={`nv ${activeTable.id === tb.id ? 'on' : ''}`}
                  style={{ justifyContent: 'space-between', marginBottom: 4 }}
                >
                  <span className="m" style={{ fontSize: 12.5 }}>{tb.schema}.{tb.table}</span>
                  <span className="kb">{tb.columns.length}</span>
                </button>
              ))}
            </div>

            <div className="bx ml-table-scroll">
              <div className="hd" style={{ paddingBottom: 12 }}>
                <div>
                  <h2 className="t m">{activeTable.schema}.{activeTable.table}</h2>
                  <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>
                    {activeTable.dbName} · {activeTable.rowsCount} rows
                  </div>
                </div>
                <button type="button" className="btn sec" style={{ height: 32, padding: '0 12px' }} onClick={() => setViewMode('table')}>
                  Open table details
                </button>
              </div>
              <div style={{ minWidth: 540 }}>
                <div className="row rh" style={{ gridTemplateColumns: '1.3fr .9fr 1fr .8fr 1fr' }}>
                  <span>Column</span><span>SQL Type</span><span>Detected as</span><span>Confidence</span><span>Status</span>
                </div>
                {activeTable.columns.map((col) => (
                  <div
                    key={col.name}
                    className="row"
                    style={{
                      gridTemplateColumns: '1.3fr .9fr 1fr .8fr 1fr',
                      background: col.status === 'Needs review' ? '#FFFBF0' : '#fff',
                    }}
                  >
                    <button
                      type="button"
                      className="m"
                      onClick={() => {
                        setSelectedColumnName(col.name);
                        setViewMode('column');
                      }}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: '#2457D6',
                        fontWeight: 600,
                        textAlign: 'left',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      {col.name}
                    </button>
                    <span className="m" style={{ color: '#5F6B7E' }}>{col.dataType}</span>
                    <span>{col.detectedAs}</span>
                    <span>{col.confidence}%</span>
                    <span><MaskBadge mode={col.status} /></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}


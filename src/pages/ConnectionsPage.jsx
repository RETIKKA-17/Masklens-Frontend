import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { maskLensService } from '../services/api';
import { Drawer, Modal, StatusDot } from '../components/ui/SharedUI';
import { PlusIcon, SearchIcon, CheckIcon, AlertTriangleIcon, DatabaseIcon } from '../components/Icons';

export default function ConnectionsPage() {
  const {
    connections,
    removedConnections,
    addConnection,
    removeConnection,
    restoreConnection,
  } = useAppState();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Slide-over drawer (Connections.dc.html)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerType, setDrawerType] = useState('PostgreSQL');
  const [drawerName, setDrawerName] = useState('');
  const [drawerHost, setDrawerHost] = useState('analytics-pg.internal.fnb.local');
  const [drawerPort, setDrawerPort] = useState('5432');
  const [drawerDb, setDrawerDb] = useState('retail_analytics');
  const [drawerUser, setDrawerUser] = useState('masklens_ro');
  const [drawerPass, setDrawerPass] = useState('••••••••••••');
  const [drawerTestResult, setDrawerTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  // Remove confirmation modal (B4.dc.html)
  const [confirmRemove, setConfirmRemove] = useState(null);

  const filtered = connections.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.host.toLowerCase().includes(q) ||
      c.database.toLowerCase().includes(q);
    const matchType = typeFilter === 'All' || c.type === typeFilter;
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchQ && matchType && matchStatus;
  });

  const handleTestDrawer = async () => {
    setTesting(true);
    setDrawerTestResult(null);
    const res = await maskLensService.testDatabaseConnection({
      type: drawerType,
      host: drawerHost,
      port: drawerPort,
      database: drawerDb,
      username: drawerUser,
    });
    setTesting(false);
    setDrawerTestResult(res.data);
  };

  const handleSaveDrawer = (e) => {
    e.preventDefault();
    if (!drawerName.trim() || !drawerHost.trim() || !drawerDb.trim()) {
      showToast('Enter connection name, host, and database name.', { type: 'error' });
      return;
    }
    const created = addConnection({
      name: drawerName.trim(),
      type: drawerType,
      host: drawerHost.trim(),
      port: drawerPort.trim() || '5432',
      database: drawerDb.trim(),
      username: drawerUser.trim() || 'masklens_ro',
      sslEnabled: true,
      readOnly: true,
      scanAfterSave: true,
    });
    setDrawerOpen(false);
    setDrawerName('');
    setDrawerTestResult(null);
    showToast(`Added read-only connection "${created.name}"`);
  };

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Database Connections</h1>
          <div className="ml-page-sub">
            Connect bank databases using read-only accounts so MaskLens can scan schemas without storing customer values.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn sec" onClick={() => setDrawerOpen(true)}>
            Quick drawer
          </button>
          <button type="button" className="btn pri" onClick={() => navigate('/connections/new')}>
            <PlusIcon size={16} />
            <span>Add connection</span>
          </button>
        </div>
      </div>

      {/* Read-only note banner (B0.dc.html) */}
      <div className="ml-banner-info">
        <span>
          MaskLens connects with <b>read-only metadata permissions</b> and never copies or stores raw customer records.
        </span>
        <Link to="/discovery">Open Data Discovery</Link>
      </div>

      {/* Filters */}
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
            placeholder="Search connections or hosts..."
            style={{ paddingLeft: 38, height: 38 }}
          />
        </div>
        <select
          className="sel-native"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by database type"
          style={{ height: 38 }}
        >
          <option value="All">All types</option>
          <option value="PostgreSQL">PostgreSQL</option>
          <option value="MySQL">MySQL</option>
          <option value="SQLite">SQLite</option>
        </select>
        <select
          className="sel-native"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          style={{ height: 38 }}
        >
          <option value="All">All statuses</option>
          <option value="Healthy">Healthy</option>
          <option value="Slow">Slow</option>
        </select>
      </div>

      {/* B1 Empty State when no connections remain */}
      {connections.length === 0 ? (
        <div
          className="bx"
          style={{
            padding: '52px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              background: '#EAF0FB',
              color: '#0B1F4B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <DatabaseIcon size={24} />
          </div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>No databases connected yet</h2>
          <div style={{ fontSize: 14, color: '#5F6B7E', maxWidth: 420, lineHeight: 1.5 }}>
            Add your first PostgreSQL, MySQL, or SQLite database to start automatic PII discovery.
          </div>
          <button type="button" className="btn pri" onClick={() => navigate('/connections/new')}>
            Add your first connection
          </button>
        </div>
      ) : (
        <div className="bx ml-table-scroll">
          <div style={{ minWidth: 780 }}>
            <div className="row rh" style={{ gridTemplateColumns: '1.5fr .9fr .7fr .8fr .9fr .9fr 170px' }}>
              <span>Connection</span>
              <span>Database type</span>
              <span>Tables</span>
              <span>Sensitive</span>
              <span>Status</span>
              <span>Last scan</span>
              <span>Actions</span>
            </div>
            {filtered.length === 0 ? (
              <div style={{ padding: '28px 22px', textAlign: 'center', color: '#5F6B7E' }}>
                No connections match your filters.
              </div>
            ) : (
              filtered.map((c) => (
                <div
                  key={c.id}
                  className="row"
                  style={{ gridTemplateColumns: '1.5fr .9fr .7fr .8fr .9fr .9fr 170px' }}
                >
                  <div>
                    <Link to={`/connections/${c.id}`} style={{ fontWeight: 600, fontSize: 14 }}>
                      {c.name}
                    </Link>
                    <div className="m" style={{ fontSize: 12, color: '#5F6B7E', marginTop: 2 }}>
                      {c.host}
                    </div>
                  </div>
                  <span>
                    <span className="tech" style={{ background: c.typeBg, color: c.typeColor }}>
                      {c.type}
                    </span>
                  </span>
                  <span>{c.tables}</span>
                  <span>{c.sensitiveCols} cols</span>
                  <span>
                    <StatusDot label={c.status} color={c.statusColor} />
                  </span>
                  <span style={{ color: '#5F6B7E' }}>{c.lastScan}</span>
                  <span style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn sec"
                      style={{ height: 30, padding: '0 10px', fontSize: 12.5 }}
                      onClick={() => navigate(`/connections/${c.id}/edit`)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn sec"
                      style={{ height: 30, padding: '0 10px', fontSize: 12.5, color: '#B42318', borderColor: '#F0B8B3' }}
                      onClick={() => setConfirmRemove(c)}
                    >
                      Remove
                    </button>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* B8 Recently Removed Card */}
      {removedConnections.length > 0 && (
        <div className="bx" style={{ padding: '18px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div>
              <h2 className="t">Recently removed</h2>
              <div style={{ fontSize: 13, color: '#5F6B7E', marginTop: 2 }}>
                Scan metadata and audit links are kept for 90 days before permanent deletion.
              </div>
            </div>
          </div>
          {removedConnections.map((rc) => (
            <div
              key={rc.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 0',
                borderTop: '1px solid #EEF1F6',
              }}
            >
              <div>
                <b>{rc.name}</b> <span className="m" style={{ color: '#5F6B7E', marginLeft: 8 }}>{rc.host}</span>
              </div>
              <button
                type="button"
                className="btn sec"
                style={{ height: 32, padding: '0 12px' }}
                onClick={() => {
                  restoreConnection(rc.id);
                  showToast(`Restored "${rc.name}"`);
                }}
              >
                Restore
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Quick Add Connection Slide-over Drawer (Connections.dc.html) */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Add new connection"
        subtitle="Connect a read-only database replica or schema"
        footer={
          <>
            <button type="button" className="btn sec" onClick={handleTestDrawer} disabled={testing}>
              {testing ? 'Testing...' : 'Test connection'}
            </button>
            <button type="submit" form="drawer-conn-form" className="btn pri">
              Save connection
            </button>
          </>
        }
      >
        <form id="drawer-conn-form" onSubmit={handleSaveDrawer} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div className="fl">1. Choose database type</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {[
                { type: 'PostgreSQL', tag: 'PG', bg: '#EAF0FB', color: '#1E40AF' },
                { type: 'MySQL', tag: 'My', bg: '#FFF4E5', color: '#92400E' },
                { type: 'SQLite', tag: 'SQ', bg: '#EEF1F6', color: '#3B475C' },
              ].map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => {
                    setDrawerType(opt.type);
                    setDrawerPort(opt.type === 'MySQL' ? '3306' : opt.type === 'SQLite' ? '—' : '5432');
                  }}
                  style={{
                    padding: '12px 10px',
                    borderRadius: 10,
                    border: drawerType === opt.type ? '2px solid #0B1F4B' : '1px solid #CBD3E0',
                    background: drawerType === opt.type ? '#F4F7FC' : '#fff',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span className="tech" style={{ background: opt.bg, color: opt.color }}>{opt.tag}</span>
                  <div style={{ fontWeight: 600, fontSize: 13.5, marginTop: 6 }}>{opt.type}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="fl" htmlFor="dr-name">Connection name</label>
            <input
              id="dr-name"
              className="in"
              value={drawerName}
              onChange={(e) => setDrawerName(e.target.value)}
              placeholder="e.g., Analytics Replica"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
            <div>
              <label className="fl" htmlFor="dr-host">Host or file path</label>
              <input id="dr-host" className="in m" value={drawerHost} onChange={(e) => setDrawerHost(e.target.value)} />
            </div>
            <div>
              <label className="fl" htmlFor="dr-port">Port</label>
              <input id="dr-port" className="in m" value={drawerPort} onChange={(e) => setDrawerPort(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="fl" htmlFor="dr-db">Database name</label>
            <input id="dr-db" className="in m" value={drawerDb} onChange={(e) => setDrawerDb(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label className="fl" htmlFor="dr-user">Read-only username</label>
              <input id="dr-user" className="in m" value={drawerUser} onChange={(e) => setDrawerUser(e.target.value)} />
            </div>
            <div>
              <label className="fl" htmlFor="dr-pass">Password</label>
              <input id="dr-pass" type="password" className="in" value={drawerPass} onChange={(e) => setDrawerPass(e.target.value)} />
            </div>
          </div>

          {drawerTestResult && (
            <div className={drawerTestResult.ok ? 'ml-banner-green' : 'ml-banner-red'}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                {drawerTestResult.ok ? <CheckIcon size={18} /> : <AlertTriangleIcon size={18} />}
                <div>
                  <div style={{ fontWeight: 700 }}>
                    {drawerTestResult.ok ? 'Connection test succeeded' : drawerTestResult.error}
                  </div>
                  <div style={{ fontSize: 12.5, marginTop: 2 }}>
                    {drawerTestResult.ok
                      ? `${drawerTestResult.serverVersion} · ${drawerTestResult.latencyMs} ms · Read-only verified`
                      : drawerTestResult.detail}
                  </div>
                </div>
              </div>
            </div>
          )}
        </form>
      </Drawer>

      {/* B4 Remove Connection Confirmation Modal */}
      <Modal
        open={!!confirmRemove}
        onClose={() => setConfirmRemove(null)}
        title={`Remove ${confirmRemove?.name}?`}
        subtitle="Audit logs and past scan history are kept for 90 days."
        footer={
          <>
            <button type="button" className="btn sec" onClick={() => setConfirmRemove(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn danger-btn"
              onClick={() => {
                const target = confirmRemove;
                removeConnection(target.id);
                setConfirmRemove(null);
                showToast(`${target.name} was removed`, {
                  type: 'success',
                  actionLabel: 'Undo',
                  onAction: () => {
                    restoreConnection(target.id);
                    showToast(`Restored ${target.name}`);
                  },
                });
              }}
            >
              Remove connection
            </button>
          </>
        }
      >
        <div style={{ fontSize: 13.5, color: '#3B475C', lineHeight: 1.6 }}>
          MaskLens will stop scanning <b>{confirmRemove?.name}</b> (<span className="m">{confirmRemove?.host}</span>). You can restore it from Recently removed within 90 days.
        </div>
      </Modal>
    </>
  );
}


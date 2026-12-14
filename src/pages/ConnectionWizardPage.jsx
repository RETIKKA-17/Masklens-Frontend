import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { maskLensService } from '../services/api';
import { Toggle } from '../components/ui/SharedUI';
import { ArrowLeftIcon, CheckIcon, AlertTriangleIcon } from '../components/Icons';

// Implements AddConnection.dc.html, B2.dc.html (error banner), and B3.dc.html (Edit connection)
export default function ConnectionWizardPage({ mode = 'add' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { connections, addConnection, updateConnection } = useAppState();
  const { showToast } = useToast();

  const existing = mode === 'edit' ? connections.find((c) => c.id === id) : null;

  const [type, setType] = useState(existing?.type || 'PostgreSQL');
  const [name, setName] = useState(existing?.name || '');
  const [host, setHost] = useState(existing?.host || 'analytics-pg.internal.fnb.local');
  const [port, setPort] = useState(existing?.port || '5432');
  const [database, setDatabase] = useState(existing?.database || 'core_analytics');
  const [username, setUsername] = useState(existing?.username || 'masklens_ro');
  const [password, setPassword] = useState('••••••••••••');
  const [sslEnabled, setSslEnabled] = useState(existing?.sslEnabled ?? true);
  const [readOnly, setReadOnly] = useState(existing?.readOnly ?? true);
  const [scanAfterSave, setScanAfterSave] = useState(true);

  const [testState, setTestState] = useState(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (existing) {
      setType(existing.type);
      setName(existing.name);
      setHost(existing.host);
      setPort(existing.port);
      setDatabase(existing.database);
      setUsername(existing.username);
      setSslEnabled(existing.sslEnabled);
      setReadOnly(existing.readOnly);
    }
  }, [existing]);

  const handleTest = async (simulateFailure = false) => {
    setTesting(true);
    const res = await maskLensService.testDatabaseConnection({
      type,
      host: simulateFailure ? 'unreachable-host.internal' : host,
      port,
      database,
      username,
    });
    setTesting(false);
    setTestState(res.data);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !host.trim() || !database.trim()) {
      showToast('Please enter connection name, host, and database.', { type: 'error' });
      return;
    }
    if (mode === 'edit' && existing) {
      updateConnection(existing.id, {
        type,
        name: name.trim(),
        host: host.trim(),
        port: port.trim(),
        database: database.trim(),
        username: username.trim(),
        sslEnabled,
        readOnly,
      });
      showToast(`Saved changes to ${name.trim()}`);
      navigate(`/connections/${existing.id}`);
      return;
    }

    const created = addConnection({
      type,
      name: name.trim(),
      host: host.trim(),
      port: port.trim() || '5432',
      database: database.trim(),
      username: username.trim(),
      sslEnabled,
      readOnly,
      scanAfterSave,
    });
    showToast(`Connection "${created.name}" saved`);
    navigate(`/connections/${created.id}`);
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button type="button" className="btn sec" style={{ height: 34, padding: '0 12px' }} onClick={() => navigate(-1)}>
          <ArrowLeftIcon size={15} />
          <span>Back</span>
        </button>
      </div>

      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">
            {mode === 'edit' ? `Edit ${existing?.name || 'connection'}` : 'Add database connection'}
          </h1>
          <div className="ml-page-sub">
            {mode === 'edit'
              ? 'Update read-only credentials, SSL encryption, or host details.'
              : 'Configure a read-only database source and test connectivity before saving.'}
          </div>
        </div>
      </div>

      <div className="ml-wizard-3col">
        {/* Left Step Sidebar */}
        <div className="bx" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { num: 1, title: 'Database engine', sub: type },
            { num: 2, title: 'Connection details', sub: host || 'Host & database' },
            { num: 3, title: 'Verify & save', sub: testState?.ok ? 'Verified' : 'Test read-only access' },
          ].map((st) => (
            <div key={st.num} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: '#0B1F4B',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flex: 'none',
                }}
              >
                {st.num}
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{st.title}</div>
                <div style={{ fontSize: 12, color: '#5F6B7E' }}>{st.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Center Form */}
        <form onSubmit={handleSubmit} className="bx" style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <div className="fl">Database engine</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {['PostgreSQL', 'MySQL', 'SQLite'].map((eng) => (
                <button
                  key={eng}
                  type="button"
                  onClick={() => {
                    setType(eng);
                    if (mode === 'add') setPort(eng === 'MySQL' ? '3306' : eng === 'SQLite' ? '—' : '5432');
                  }}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 9,
                    border: type === eng ? '2px solid #0B1F4B' : '1px solid #CBD3E0',
                    background: type === eng ? '#F4F7FC' : '#fff',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  {eng}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="fl" htmlFor="wiz-name">Display name</label>
            <input
              id="wiz-name"
              className="in"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Cards Production Replica"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
            <div>
              <label className="fl" htmlFor="wiz-host">Host or file path</label>
              <input id="wiz-host" className="in m" value={host} onChange={(e) => setHost(e.target.value)} />
            </div>
            <div>
              <label className="fl" htmlFor="wiz-port">Port</label>
              <input id="wiz-port" className="in m" value={port} onChange={(e) => setPort(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="fl" htmlFor="wiz-db">Database name</label>
            <input id="wiz-db" className="in m" value={database} onChange={(e) => setDatabase(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="fl" htmlFor="wiz-user">Username</label>
              <input id="wiz-user" className="in m" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <div>
              <label className="fl" htmlFor="wiz-pass">Password</label>
              <input id="wiz-pass" type="password" className="in" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>

          <div style={{ borderTop: '1px solid #EEF1F6', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontWeight: 600, fontSize: 13.5 }}>Advanced options</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 500 }}>Require SSL / TLS</div>
                <div style={{ fontSize: 12, color: '#5F6B7E' }}>Encrypt schema inspection traffic</div>
              </div>
              <Toggle checked={sslEnabled} onChange={setSslEnabled} label="Require SSL" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 500 }}>Enforce read-only mode</div>
                <div style={{ fontSize: 12, color: '#5F6B7E' }}>Reject any write or DDL statements</div>
              </div>
              <Toggle checked={readOnly} onChange={setReadOnly} label="Enforce read-only" />
            </div>
            {mode === 'add' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>Scan right after saving</div>
                  <div style={{ fontSize: 12, color: '#5F6B7E' }}>Automatically classify schemas for PII</div>
                </div>
                <Toggle checked={scanAfterSave} onChange={setScanAfterSave} label="Scan right after saving" />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingTop: 6 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn sec" onClick={() => handleTest(false)} disabled={testing}>
                {testing ? 'Testing...' : 'Test connection'}
              </button>
              <button
                type="button"
                className="btn sec"
                style={{ fontSize: 12.5, color: '#5F6B7E' }}
                onClick={() => handleTest(true)}
                disabled={testing}
              >
                Simulate timeout error
              </button>
            </div>
            <button type="submit" className="btn pri">
              {mode === 'edit' ? 'Save changes' : 'Save connection'}
            </button>
          </div>
        </form>

        {/* Right Status & Checklist Column (AddConnection + B2 error card) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {testState && testState.ok && (
            <div className="bx" style={{ padding: '18px 20px', borderColor: '#A7F3D0', background: '#ECFDF5' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: '#065F46', fontWeight: 700, marginBottom: 6 }}>
                <CheckIcon size={18} />
                <span>Ready to save</span>
              </div>
              <div style={{ fontSize: 13, color: '#065F46', lineHeight: 1.5 }}>
                Connected in {testState.latencyMs} ms ({testState.serverVersion}). Read-only SELECT &amp; schema privileges verified.
              </div>
            </div>
          )}

          {testState && !testState.ok && (
            <div className="bx" style={{ padding: '18px 20px', borderColor: '#F0B8B3', background: '#FEF6F5' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: '#B42318', fontWeight: 700, marginBottom: 6 }}>
                <AlertTriangleIcon size={18} />
                <span>{testState.error}</span>
              </div>
              <div style={{ fontSize: 13, color: '#911B12', lineHeight: 1.5, marginBottom: 10 }}>
                {testState.detail}
              </div>
              <div style={{ fontSize: 12.5, color: '#7A1C16' }}>
                • Verify MaskLens IP is allowed on port {port}<br />
                • Confirm read-only user exists<br />
                • Check SSL certificate settings
              </div>
            </div>
          )}

          <div className="bx" style={{ padding: '18px 20px' }}>
            <h2 className="t" style={{ marginBottom: 10 }}>What you will need</h2>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: '#3B475C', lineHeight: 1.7 }}>
              <li>A read-only database account</li>
              <li>SELECT permission on metadata tables</li>
              <li>Network reachability from MaskLens collector</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}


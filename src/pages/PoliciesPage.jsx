import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  MATRIX_ROLES,
  DATA_TYPE_SAMPLES,
  IMMUTABLE_SYSTEM_RULES,
} from '../data/mockPolicies';
import { MaskBadge, Modal } from '../components/ui/SharedUI';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';

const MODES = ['Full', 'Partial', 'Hashed', 'Redacted'];

// Implements Policies.dc.html (Matrix + inline edit), PolicyCreate.dc.html, E1 (Detail), E2 (Delete modal)
export default function PoliciesPage({ view = 'matrix' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    policyMatrix,
    customPolicies,
    updatePolicyCell,
    addCustomPolicy,
    deleteCustomPolicy,
  } = useAppState();
  const { showToast } = useToast();

  // Inline edit state on Matrix page
  const [selectedCell, setSelectedCell] = useState({ dataType: 'Aadhaar', roleId: 'teller' });

  // Create wizard state
  const [newRoleId, setNewRoleId] = useState('teller');
  const [newDataType, setNewDataType] = useState('Aadhaar');
  const [newMode, setNewMode] = useState('Partial');
  const [newPattern, setNewPattern] = useState('Last 4 digits visible (XXXX-XXXX-9012)');
  const [newScope, setNewScope] = useState('All branches · All databases');

  // Delete confirmation modal (E2)
  const [deleteTarget, setDeleteTarget] = useState(null);

  // E1: Policy Detail View
  if (view === 'detail') {
    const policy = customPolicies.find((p) => p.id === id) || customPolicies[0];
    const sample = DATA_TYPE_SAMPLES[policy?.dataType || 'Aadhaar'];
    return (
      <>
        <div>
          <button type="button" className="btn sec" style={{ height: 34, padding: '0 12px' }} onClick={() => navigate('/policies')}>
            <ArrowLeftIcon size={15} />
            <span>Back to Masking Policies</span>
          </button>
        </div>

        <div className="ml-page-head">
          <div>
            <h1 className="ml-page-title">{policy.name}</h1>
            <div className="ml-page-sub">
              {policy.appliesTo} · Updated {policy.updatedAt} by {policy.updatedBy}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn sec" onClick={() => setDeleteTarget(policy)}>
              <TrashIcon size={15} />
              <span>Delete policy</span>
            </button>
          </div>
        </div>

        <div className="ml-grid-2-1">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="bx" style={{ padding: '20px 24px' }}>
              <h2 className="t" style={{ marginBottom: 14 }}>Before &amp; after masking</h2>
              <div className="ml-grid-1-1">
                <div style={{ padding: 14, borderRadius: 10, background: '#F8FAFC', border: '1px solid #E3E8EF' }}>
                  <div className="lb">Stored format (masked sample)</div>
                  <div className="m" style={{ fontSize: 15, fontWeight: 600, marginTop: 6 }}>4821 •••• ••••</div>
                </div>
                <div style={{ padding: 14, borderRadius: 10, background: '#FFF4E5', border: '1px solid #FDE68A' }}>
                  <div className="lb">{policy.roleLabel} sees ({policy.mode})</div>
                  <div className="m" style={{ fontSize: 15, fontWeight: 600, marginTop: 6 }}>
                    {sample?.[policy.mode] || 'XXXX-XXXX-9012'}
                  </div>
                </div>
              </div>
            </div>

            <div className="bx ml-table-scroll">
              <div className="hd" style={{ paddingBottom: 12 }}>
                <h2 className="t">Covered columns</h2>
              </div>
              <div style={{ minWidth: 420 }}>
                <div className="row rh" style={{ gridTemplateColumns: '1fr 1.2fr 1fr' }}>
                  <span>Database</span><span>Table</span><span>Column</span>
                </div>
                {policy.columnsCovered.map((col, idx) => (
                  <div key={idx} className="row" style={{ gridTemplateColumns: '1fr 1.2fr 1fr' }}>
                    <span>{col.db}</span>
                    <span className="m">{col.table}</span>
                    <span className="m" style={{ fontWeight: 600 }}>{col.column}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="bx" style={{ padding: '20px 22px' }}>
              <h2 className="t" style={{ marginBottom: 10 }}>Policy details</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', rowGap: 8, fontSize: 13.5 }}>
                <span className="lb">Role</span><span>{policy.roleLabel}</span>
                <span className="lb">Data type</span><span>{policy.dataType}</span>
                <span className="lb">Masking</span><span><MaskBadge mode={policy.mode} /></span>
                <span className="lb">Rule</span><span>{policy.pattern}</span>
              </div>
            </div>

            <div className="bx" style={{ padding: '20px 22px' }}>
              <h2 className="t" style={{ marginBottom: 10 }}>Change history</h2>
              {policy.history.map((h, i) => (
                <div key={i} style={{ padding: '8px 0', borderTop: i ? '1px solid #EEF1F6' : 0, fontSize: 13 }}>
                  <div style={{ fontWeight: 600 }}>{h.change}</div>
                  <div style={{ color: '#5F6B7E', fontSize: 12 }}>{h.when} · {h.who}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Modal
          open={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          title={`Delete policy "${deleteTarget?.name}"?`}
          footer={
            <>
              <button type="button" className="btn sec" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button
                type="button"
                className="btn danger-btn"
                onClick={() => {
                  deleteCustomPolicy(deleteTarget.id);
                  setDeleteTarget(null);
                  showToast(`Deleted policy ${deleteTarget.name}`);
                  navigate('/policies');
                }}
              >
                Delete policy
              </button>
            </>
          }
        >
          Affected columns will revert to the default bank-wide Redacted fallback until another policy applies.
        </Modal>
      </>
    );
  }

  // PolicyCreate.dc.html: 3-Step New Masking Policy Page
  if (view === 'create') {
    const roleLabel = MATRIX_ROLES.find((r) => r.id === newRoleId)?.label || 'Teller';
    const sample = DATA_TYPE_SAMPLES[newDataType] || DATA_TYPE_SAMPLES.Aadhaar;

    const handleCreate = (e) => {
      e.preventDefault();
      const created = addCustomPolicy(
        {
          name: `${roleLabel} · ${newDataType}`,
          roleId: newRoleId,
          roleLabel,
          dataType: newDataType,
          mode: newMode,
          pattern: newPattern,
          appliesTo: newScope,
        },
        currentUser.userName
      );
      showToast(`Created policy ${created.name}`);
      navigate(`/policies/${created.id}`);
    };

    return (
      <>
        <div>
          <button type="button" className="btn sec" style={{ height: 34, padding: '0 12px' }} onClick={() => navigate('/policies')}>
            <ArrowLeftIcon size={15} />
            <span>Back to Masking Policies</span>
          </button>
        </div>

        <div className="ml-page-head">
          <div>
            <h1 className="ml-page-title">New masking policy</h1>
            <div className="ml-page-sub">Define who sees what, which PII category it covers, and how values are transformed.</div>
          </div>
        </div>

        <div className="ml-grid-2-1">
          <form onSubmit={handleCreate} className="bx" style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>1. Who is this for?</div>
              <select className="in sel-native" value={newRoleId} onChange={(e) => setNewRoleId(e.target.value)}>
                {MATRIX_ROLES.map((r) => (
                  <option key={r.id} value={r.id}>{r.label}</option>
                ))}
              </select>
            </div>

            <div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>2. What data does it cover?</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {Object.keys(DATA_TYPE_SAMPLES).map((dt) => (
                  <button
                    key={dt}
                    type="button"
                    onClick={() => setNewDataType(dt)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 8,
                      border: newDataType === dt ? '2px solid #0B1F4B' : '1px solid #CBD3E0',
                      background: newDataType === dt ? '#EAF0FB' : '#fff',
                      fontWeight: newDataType === dt ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {dt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>3. How should it appear?</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                {[
                  { m: 'Full', desc: 'Unmasked readable value (restricted roles only)' },
                  { m: 'Partial', desc: 'Show last 4 digits or domain only' },
                  { m: 'Hashed', desc: 'Consistent SHA-256 token for analytics joins' },
                  { m: 'Redacted', desc: 'Replaced entirely with ••••••••' },
                ].map((opt) => (
                  <button
                    key={opt.m}
                    type="button"
                    onClick={() => setNewMode(opt.m)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 10,
                      border: newMode === opt.m ? '2px solid #0B1F4B' : '1px solid #CBD3E0',
                      background: newMode === opt.m ? '#F4F7FC' : '#fff',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <MaskBadge mode={opt.m} />
                    <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 6 }}>{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="fl" htmlFor="pol-pat">Pattern note</label>
                <input id="pol-pat" className="in" value={newPattern} onChange={(e) => setNewPattern(e.target.value)} />
              </div>
              <div>
                <label className="fl" htmlFor="pol-scope">Scope</label>
                <input id="pol-scope" className="in" value={newScope} onChange={(e) => setNewScope(e.target.value)} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn pri">Save policy</button>
              <button type="button" className="btn sec" onClick={() => navigate('/policies')}>Cancel</button>
            </div>
          </form>

          {/* Right Summary & Live Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="bx" style={{ padding: '20px 22px' }}>
              <h2 className="t" style={{ marginBottom: 10 }}>Policy preview</h2>
              <div style={{ fontSize: 13.5, color: '#5F6B7E', marginBottom: 12 }}>
                <b>{roleLabel}</b> viewing <b>{newDataType}</b>
              </div>
              <div style={{ padding: 12, borderRadius: 8, background: '#F8FAFC', border: '1px solid #E3E8EF', marginBottom: 10 }}>
                <div className="lb">Sample stored input</div>
                <div className="m" style={{ marginTop: 4 }}>{sample.raw}</div>
              </div>
              <div style={{ padding: 12, borderRadius: 8, background: '#EAF0FB', border: '1px solid #C9D7F3' }}>
                <div className="lb">Result for {roleLabel} ({newMode})</div>
                <div className="m" style={{ marginTop: 4, fontWeight: 700 }}>{sample[newMode]}</div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Default: Role-by-Data-Type Matrix (Policies.dc.html)
  const activeRow = policyMatrix.find((r) => r.dataType === selectedCell.dataType) || policyMatrix[0];
  const activeMode = activeRow.rules[selectedCell.roleId];
  const activeRoleLabel = MATRIX_ROLES.find((r) => r.id === selectedCell.roleId)?.label || '';
  const activeSample = DATA_TYPE_SAMPLES[selectedCell.dataType] || DATA_TYPE_SAMPLES.Aadhaar;

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Masking Policies</h1>
          <div className="ml-page-sub">
            Click any cell in the role-by-data-type matrix to inspect or change how that role sees sensitive columns.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn pri" onClick={() => navigate('/policies/new')}>
            <PlusIcon size={16} />
            <span>New policy</span>
          </button>
        </div>
      </div>

      {/* Role-by-Data-Type Matrix */}
      <div className="bx ml-table-scroll">
        <div style={{ minWidth: 840 }}>
          <div className="row rh" style={{ gridTemplateColumns: '1.2fr repeat(7, 1fr)' }}>
            <span>Data type</span>
            {MATRIX_ROLES.map((r) => (
              <span key={r.id} style={{ textAlign: 'center' }}>{r.label}</span>
            ))}
          </div>
          {policyMatrix.map((row) => (
            <div key={row.dataType} className="row" style={{ gridTemplateColumns: '1.2fr repeat(7, 1fr)' }}>
              <span style={{ fontWeight: 600 }}>{row.dataType}</span>
              {MATRIX_ROLES.map((r) => {
                const mode = row.rules[r.id];
                const isSelected = selectedCell.dataType === row.dataType && selectedCell.roleId === r.id;
                return (
                  <span key={r.id} style={{ display: 'flex', justifyContent: 'center' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedCell({ dataType: row.dataType, roleId: r.id })}
                      style={{
                        border: isSelected ? '2px solid #0B1F4B' : '1px solid transparent',
                        borderRadius: 8,
                        padding: 2,
                        background: 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      <MaskBadge mode={mode} />
                    </button>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom 2-column Inline Edit Policy + Rules That Always Apply */}
      <div className="ml-grid-1-1">
        <div className="bx" style={{ padding: '20px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 className="t">Edit policy · {activeRoleLabel} · {selectedCell.dataType}</h2>
            <MaskBadge mode={activeMode} />
          </div>
          <div style={{ fontSize: 13.5, color: '#5F6B7E', marginBottom: 14 }}>
            Preview for {activeRoleLabel}: <span className="m" style={{ color: '#0F1B33', fontWeight: 600 }}>{activeSample[activeMode]}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  updatePolicyCell(selectedCell.dataType, selectedCell.roleId, m, currentUser.userName);
                  showToast(`Updated ${activeRoleLabel} · ${selectedCell.dataType} to ${m}`);
                }}
                className={activeMode === m ? 'btn pri' : 'btn sec'}
                style={{ height: 34, padding: '0 14px', fontSize: 13 }}
              >
                {m}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 13 }}>
            Named policies:{' '}
            {customPolicies.map((p, idx) => (
              <React.Fragment key={p.id}>
                {idx > 0 && ' · '}
                <Link to={`/policies/${p.id}`}>{p.name}</Link>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="bx" style={{ padding: '20px 24px' }}>
          <h2 className="t" style={{ marginBottom: 12 }}>Rules that always apply</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: '#3B475C', lineHeight: 1.75 }}>
            {IMMUTABLE_SYSTEM_RULES.map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}


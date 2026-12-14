import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useAuth } from '../context/AuthContext';
import { MATRIX_ROLES, DATA_TYPE_SAMPLES } from '../data/mockPolicies';
import { MaskBadge } from '../components/ui/SharedUI';

const COLUMN_TO_TYPE = {
  full_name: 'Name',
  email: 'Email',
  phone: 'Phone',
  address: 'Address',
  aadhaar_no: 'Aadhaar',
  pan_no: 'PAN',
  card_number: 'Card number',
  dob: 'Unclassified',
};

// Implements Explain.dc.html (Teller viewing email), F1.dc.html (Analyst viewing aadhaar_no), F2.dc.html (Manager viewing dob unclassified)
export default function ExplainMaskPage() {
  const { roleId } = useAuth();
  const { policyMatrix, classifications } = useAppState();

  const [db, setDb] = useState('Core Banking');
  const [table, setTable] = useState('public.customers');
  const [column, setColumn] = useState(roleId === 'data_analyst' ? 'aadhaar_no' : roleId === 'branch_manager' ? 'dob' : 'email');
  const [viewingAs, setViewingAs] = useState(
    MATRIX_ROLES.some((r) => r.id === roleId) ? roleId : 'teller'
  );

  const clsMatch = classifications.find((c) => c.column === column);
  const piiType =
    clsMatch && clsMatch.status === 'Approved'
      ? clsMatch.suggestedType
      : COLUMN_TO_TYPE[column] || 'Email';

  const isUnclassified = piiType === 'Unclassified';
  const matrixRow = policyMatrix.find((r) => r.dataType === piiType);
  const mode = isUnclassified ? 'Redacted' : matrixRow?.rules[viewingAs] || 'Redacted';
  const sample = DATA_TYPE_SAMPLES[piiType] || {
    raw: '1986-04-19',
    Redacted: 'Hidden (unclassified)',
    Partial: '1986-••-••',
    Hashed: 'sha256:7d19…55fe',
    Full: '1986-04-19',
  };
  const viewerLabel = MATRIX_ROLES.find((r) => r.id === viewingAs)?.label || 'Teller';

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Explain My Mask</h1>
          <div className="ml-page-sub">
            Pick any column and role to trace why a field is visible, partially masked, hashed, or hidden.
          </div>
        </div>
      </div>

      {/* 4 Interactive Selectors */}
      <div className="bx" style={{ padding: '18px 22px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
        <div>
          <label className="fl" htmlFor="exp-db">Database</label>
          <select id="exp-db" className="in sel-native" value={db} onChange={(e) => setDb(e.target.value)}>
            <option value="Core Banking">Core Banking</option>
            <option value="Loans">Loans</option>
          </select>
        </div>
        <div>
          <label className="fl" htmlFor="exp-tb">Table</label>
          <select id="exp-tb" className="in sel-native" value={table} onChange={(e) => setTable(e.target.value)}>
            <option value="public.customers">public.customers</option>
            <option value="public.loan_applications">public.loan_applications</option>
          </select>
        </div>
        <div>
          <label className="fl" htmlFor="exp-col">Column</label>
          <select id="exp-col" className="in sel-native m" value={column} onChange={(e) => setColumn(e.target.value)}>
            {Object.keys(COLUMN_TO_TYPE).map((col) => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="fl" htmlFor="exp-role">Viewing as</label>
          <select id="exp-role" className="in sel-native" value={viewingAs} onChange={(e) => setViewingAs(e.target.value)}>
            {MATRIX_ROLES.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
        </div>
      </div>

      {isUnclassified && (
        <div className="ml-banner-amber">
          <span>
            <b><span className="m">{column}</span> has not been classified yet.</b> MaskLens hides unclassified columns from all roles by default.
          </span>
          {roleId === 'security_admin' ? (
            <Link to="/classification">Classify this column →</Link>
          ) : (
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>Waiting for Security Administrator review</span>
          )}
        </div>
      )}

      <div className="ml-grid-2-1">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Sample Before -> After */}
          <div className="bx" style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 className="t">What {viewerLabel} sees for <span className="m">{column}</span></h2>
              <MaskBadge mode={mode} />
            </div>
            <div className="ml-grid-1-1">
              <div style={{ padding: 14, borderRadius: 10, background: '#F8FAFC', border: '1px solid #E3E8EF' }}>
                <div className="lb">Illustrative pattern (masked demo input)</div>
                <div className="m" style={{ fontSize: 15, fontWeight: 600, marginTop: 6 }}>{sample.raw}</div>
              </div>
              <div style={{ padding: 14, borderRadius: 10, background: '#EAF0FB', border: '1px solid #C9D7F3' }}>
                <div className="lb">Output for {viewerLabel}</div>
                <div className="m" style={{ fontSize: 15, fontWeight: 700, marginTop: 6, color: '#0B1F4B' }}>
                  {sample[mode]}
                </div>
              </div>
            </div>
          </div>

          {/* 3-Step Why It Was Masked */}
          <div className="bx" style={{ padding: '20px 24px' }}>
            <h2 className="t" style={{ marginBottom: 14 }}>Why it was masked</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                {
                  step: '1',
                  title: `Column discovered in ${db} · ${table}`,
                  desc: isUnclassified
                    ? 'Scanner flagged date values (`dob`), awaiting Security Administrator approval.'
                    : `Scanner classified "${column}" as ${piiType}.`,
                },
                {
                  step: '2',
                  title: `Role policy evaluated for ${viewerLabel}`,
                  desc: isUnclassified
                    ? 'Unclassified fallback rule applies: Redacted for all roles.'
                    : `Bank-wide policy assigns "${mode}" visibility for ${viewerLabel} on ${piiType}.`,
                },
                {
                  step: '3',
                  title: 'Result transformed before leaving MaskLens',
                  desc: `Output is deterministically formatted as "${sample[mode]}" and logged to audit.`,
                },
              ].map((st) => (
                <div key={st.step} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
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
                    {st.step}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{st.title}</div>
                    <div style={{ fontSize: 13, color: '#5F6B7E', marginTop: 2 }}>{st.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="bx" style={{ padding: '20px 22px' }}>
            <h2 className="t" style={{ marginBottom: 12 }}>Same value, other roles</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {MATRIX_ROLES.map((r) => {
                const rMode = isUnclassified ? 'Redacted' : matrixRow?.rules[r.id] || 'Redacted';
                return (
                  <div
                    key={r.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 0',
                      borderTop: '1px solid #EEF1F6',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: r.id === viewingAs ? 700 : 500 }}>{r.label}</div>
                      <div className="m" style={{ fontSize: 12, color: '#5F6B7E' }}>{sample[rMode]}</div>
                    </div>
                    <MaskBadge mode={rMode} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}


import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { TELLER_CUSTOMERS } from '../data/mockAudit';
import { MaskBadge, Modal } from '../components/ui/SharedUI';
import { SearchIcon, LockIcon } from '../components/Icons';

// Implements T2.dc.html (Customer Lookup) and T3.dc.html (Request access modal)
export default function TellerLookupPage() {
  const { currentUser } = useAuth();
  const { createAccessRequest } = useAppState();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || 'Raj');
  const [selectedId, setSelectedId] = useState(TELLER_CUSTOMERS[0].id);

  // T3 Request access modal
  const [reqModalField, setReqModalField] = useState(null);
  const [reqDuration, setReqDuration] = useState('15 minutes');
  const [reqReason, setReqReason] = useState('Customer asked about a card dispute');

  const q = query.trim().toLowerCase();
  const matches = TELLER_CUSTOMERS.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.accountNo.toLowerCase().includes(q)
  );

  const activeCustomer =
    matches.find((c) => c.id === selectedId) || matches[0] || TELLER_CUSTOMERS[0];

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Customer Lookup</h1>
          <div className="ml-page-sub">
            Branch scope locked to <b>Chennai Main</b>. Aadhaar, PAN, and card numbers are automatically masked.
          </div>
        </div>
        <button type="button" className="btn sec" onClick={() => navigate('/explain')}>
          Explain My Mask
        </button>
      </div>

      {/* Search bar */}
      <div style={{ display: 'flex', gap: 10, maxWidth: 640, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
          <SearchIcon size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#5F6B7E' }} />
          <input
            className="in"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer name, ID, or last 4 digits..."
            style={{ paddingLeft: 38 }}
          />
        </div>
        <select
          className="sel-native"
          aria-label="Branch scope (locked)"
          value="Chennai Main"
          onChange={(e) => {
            if (e.target.value !== 'Chennai Main') {
              navigate('/out-of-branch-blocked');
            }
          }}
        >
          <option value="Chennai Main">Chennai Main (Your branch)</option>
          <option value="Mumbai Fort">Mumbai Fort (Restricted)</option>
        </select>
      </div>

      <div className="ml-split-tree" style={{ gridTemplateColumns: '320px 1fr' }}>
        {/* Left Match List */}
        <div className="bx" style={{ padding: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#5F6B7E', textTransform: 'uppercase', marginBottom: 8 }}>
            Matches ({matches.length})
          </div>
          {matches.length === 0 ? (
            <div style={{ padding: '20px 8px', color: '#5F6B7E', fontSize: 13.5 }}>
              No Chennai Main customers match "{query}".
            </div>
          ) : (
            matches.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`nv ${activeCustomer.id === c.id ? 'on' : ''}`}
                style={{
                  height: 'auto',
                  padding: '10px 12px',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: 2,
                  marginBottom: 4,
                }}
              >
                <span style={{ fontWeight: 600 }}>{c.name}</span>
                <span className="m" style={{ fontSize: 12, color: '#5F6B7E' }}>{c.accountNo} · {c.branch}</span>
              </button>
            ))
          )}
        </div>

        {/* Right Masked Customer Record */}
        <div className="bx" style={{ padding: '22px 26px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{activeCustomer.name}</h2>
              <div className="m" style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 3 }}>
                {activeCustomer.id} · {activeCustomer.branch} · KYC {activeCustomer.kycStatus}
              </div>
            </div>
            <MaskBadge mode="Partial" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Account number', val: activeCustomer.accountNo, mode: 'Partial', requestable: false },
              { label: 'Available balance', val: activeCustomer.balance, mode: 'Visible', requestable: false },
              { label: 'Aadhaar', val: activeCustomer.aadhaarMasked, mode: 'Partial', requestable: true, col: 'customers.aadhaar_no' },
              { label: 'PAN', val: activeCustomer.panMasked, mode: 'Partial', requestable: false },
              { label: 'Card number', val: activeCustomer.cardMasked, mode: 'Partial', requestable: true, col: 'customers.card_number' },
              { label: 'Phone', val: activeCustomer.phoneMasked, mode: 'Partial', requestable: false },
              { label: 'Email', val: activeCustomer.emailMasked, mode: 'Partial', requestable: false },
              { label: 'Date of birth', val: activeCustomer.dobMasked, mode: 'Redacted', requestable: false },
              { label: 'Address', val: activeCustomer.addressMasked, mode: 'Partial', requestable: false },
            ].map((row) => (
              <div
                key={row.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 0',
                  borderTop: '1px solid #EEF1F6',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div className="lb">{row.label}</div>
                  <div className="m" style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>{row.val}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <MaskBadge mode={row.mode} />
                  {row.requestable && (
                    <button
                      type="button"
                      className="btn sec"
                      style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                      onClick={() => setReqModalField(row)}
                    >
                      <LockIcon size={13} />
                      <span>Request full view</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* T3 Temporary Access Request Modal */}
      <Modal
        open={!!reqModalField}
        onClose={() => setReqModalField(null)}
        title={`Request access to ${reqModalField?.label}`}
        subtitle={`${activeCustomer.name} · ${reqModalField?.col}`}
        footer={
          <>
            <button type="button" className="btn sec" onClick={() => setReqModalField(null)}>Cancel</button>
            <button
              type="button"
              className="btn pri"
              onClick={() => {
                createAccessRequest({
                  requestedBy: currentUser.userName,
                  role: currentUser.label,
                  target: `${reqModalField.col} · 1 customer (${activeCustomer.name})`,
                  reason: reqReason,
                  duration: reqDuration,
                });
                setReqModalField(null);
                showToast('Temporary access request sent to Security Administrator');
              }}
            >
              Send request
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="fl" htmlFor="t3-dur">How long do you need it?</label>
            <select id="t3-dur" className="in sel-native" value={reqDuration} onChange={(e) => setReqDuration(e.target.value)}>
              <option value="15 minutes">15 minutes</option>
              <option value="1 hour">1 hour</option>
              <option value="End of shift">End of shift</option>
            </select>
          </div>
          <div>
            <label className="fl" htmlFor="t3-why">Why do you need this field?</label>
            <textarea id="t3-why" className="ta" rows={3} value={reqReason} onChange={(e) => setReqReason(e.target.value)} />
          </div>
        </div>
      </Modal>
    </>
  );
}


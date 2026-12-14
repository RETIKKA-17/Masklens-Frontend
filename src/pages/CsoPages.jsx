import React, { useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { TELLER_CUSTOMERS } from '../data/mockAudit';
import { MaskBadge, Modal } from '../components/ui/SharedUI';
import { SearchIcon } from '../components/Icons';

// Implements CS2.dc.html (Customer Profiles) & CS3.dc.html (Complaints split view)
export function CustomerProfilesPage() {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(TELLER_CUSTOMERS[0].id);

  const list = TELLER_CUSTOMERS.filter(
    (c) => !search.trim() || c.name.toLowerCase().includes(search.toLowerCase())
  );
  const cust = list.find((c) => c.id === selectedId) || list[0] || TELLER_CUSTOMERS[0];

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Customer Profiles</h1>
          <div className="ml-page-sub">
            Customer service desk view for Chennai Main. Aadhaar and card numbers remain redacted.
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', maxWidth: 360 }}>
        <SearchIcon size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#5F6B7E' }} />
        <input
          className="in"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer profile..."
          style={{ paddingLeft: 38 }}
        />
      </div>

      <div className="ml-split-tree" style={{ gridTemplateColumns: '290px 1fr' }}>
        <div className="bx" style={{ padding: 14 }}>
          {list.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`nv ${cust.id === c.id ? 'on' : ''}`}
              style={{ height: 'auto', padding: '10px 12px', flexDirection: 'column', alignItems: 'flex-start', marginBottom: 4 }}
            >
              <span style={{ fontWeight: 600 }}>{c.name}</span>
              <span style={{ fontSize: 12, color: '#5F6B7E' }}>{c.id} · {c.kycStatus}</span>
            </button>
          ))}
        </div>

        <div className="bx" style={{ padding: '22px 26px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{cust.name}</h2>
              <div style={{ fontSize: 13, color: '#5F6B7E', marginTop: 3 }}>
                {cust.id} · {cust.branch} Branch
              </div>
            </div>
            <MaskBadge mode="Completed" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            {[
              { label: 'Phone', val: cust.phoneMasked, rule: 'Partial' },
              { label: 'Email', val: cust.emailMasked, rule: 'Partial' },
              { label: 'PAN', val: cust.panMasked, rule: 'Partial' },
              { label: 'Aadhaar', val: '•••••••• (Redacted)', rule: 'Redacted' },
              { label: 'Card number', val: '•••••••• (Redacted)', rule: 'Redacted' },
              { label: 'Address', val: cust.addressMasked, rule: 'Partial' },
            ].map((f) => (
              <div key={f.label} style={{ padding: 14, borderRadius: 10, border: '1px solid #E3E8EF' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span className="lb">{f.label}</span>
                  <MaskBadge mode={f.rule} />
                </div>
                <div className="m" style={{ fontWeight: 600 }}>{f.val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export function ComplaintsPage() {
  const { complaints, setComplaints } = useAppState();
  const { showToast } = useToast();
  const [selectedId, setSelectedId] = useState(complaints[0]?.id || 'CMP-4821');
  const [noteInput, setNoteInput] = useState('');
  const [newModal, setNewModal] = useState(false);
  const [newCust, setNewCust] = useState('Raj Kumar');
  const [newSubj, setNewSubj] = useState('');

  const active = complaints.find((c) => c.id === selectedId) || complaints[0];

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Complaints</h1>
          <div className="ml-page-sub">Manage customer service tickets while protected PII stays masked.</div>
        </div>
        <button type="button" className="btn pri" onClick={() => setNewModal(true)}>
          New complaint
        </button>
      </div>

      <div className="ml-split-tree" style={{ gridTemplateColumns: '320px 1fr' }}>
        <div className="bx" style={{ padding: 14 }}>
          {complaints.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`nv ${active?.id === c.id ? 'on' : ''}`}
              style={{
                height: 'auto',
                padding: '10px 12px',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 4,
                marginBottom: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <span className="m" style={{ fontSize: 12, fontWeight: 700 }}>{c.id}</span>
                <MaskBadge mode={c.status} />
              </div>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>{c.customer}</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E' }}>{c.subject}</div>
            </button>
          ))}
        </div>

        {active && (
          <div className="bx" style={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>{active.subject}</h2>
                <div style={{ fontSize: 13, color: '#5F6B7E', marginTop: 4 }}>
                  {active.id} · Customer: <b>{active.customer}</b> · Channel: {active.channel} · Opened {active.opened}
                </div>
              </div>
              <select
                className="sel-native"
                value={active.status}
                onChange={(e) => {
                  const st = e.target.value;
                  setComplaints((prev) => prev.map((x) => (x.id === active.id ? { ...x, status: st } : x)));
                  showToast(`Updated ${active.id} status to ${st}`);
                }}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div style={{ padding: 14, borderRadius: 10, background: '#F8FAFC', border: '1px solid #E3E8EF', fontSize: 13.5, lineHeight: 1.6 }}>
              {active.notes}
            </div>

            <div>
              <label className="fl" htmlFor="cmp-note">Add case note</label>
              <textarea
                id="cmp-note"
                className="ta"
                rows={3}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Write a follow-up note..."
              />
              <button
                type="button"
                className="btn pri"
                style={{ marginTop: 10 }}
                onClick={() => {
                  if (!noteInput.trim()) return;
                  setComplaints((prev) =>
                    prev.map((x) =>
                      x.id === active.id ? { ...x, notes: `${x.notes}\n\n[Meera Joshi]: ${noteInput.trim()}` } : x
                    )
                  );
                  setNoteInput('');
                  showToast(`Saved note on ${active.id}`);
                }}
              >
                Add note
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={newModal}
        onClose={() => setNewModal(false)}
        title="Log customer complaint"
        footer={
          <>
            <button type="button" className="btn sec" onClick={() => setNewModal(false)}>Cancel</button>
            <button
              type="button"
              className="btn pri"
              onClick={() => {
                if (!newSubj.trim()) return;
                const created = {
                  id: `CMP-${Math.floor(4822 + Math.random() * 90)}`,
                  customer: newCust,
                  subject: newSubj.trim(),
                  channel: 'Branch Desk',
                  priority: 'Medium',
                  status: 'Open',
                  opened: 'Just now',
                  assignedTo: 'Meera Joshi',
                  notes: 'Logged by Customer Service Officer.',
                };
                setComplaints((prev) => [created, ...prev]);
                setSelectedId(created.id);
                setNewSubj('');
                setNewModal(false);
                showToast(`Created complaint ${created.id}`);
              }}
            >
              Create ticket
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label className="fl" htmlFor="nc-cust">Customer</label>
            <select id="nc-cust" className="in sel-native" value={newCust} onChange={(e) => setNewCust(e.target.value)}>
              {TELLER_CUSTOMERS.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="fl" htmlFor="nc-sub">Subject</label>
            <input id="nc-sub" className="in" value={newSubj} onChange={(e) => setNewSubj(e.target.value)} placeholder="Describe customer issue..." />
          </div>
        </div>
      </Modal>
    </>
  );
}


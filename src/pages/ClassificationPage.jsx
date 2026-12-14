import React, { useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PII_CATEGORIES } from '../data/mockClassifications';
import { Checkbox, MaskBadge, Modal } from '../components/ui/SharedUI';
import { ArrowLeftIcon, SearchIcon } from '../components/Icons';

// Implements Classification.dc.html, D1 (Approved tab + Revoke), D2 (Edit modal), D3 (Reject modal), D4 (Classify unknown column)
export default function ClassificationPage() {
  const { currentUser } = useAuth();
  const {
    classifications,
    toggleClassificationSelect,
    approveClassification,
    approveSelectedClassifications,
    updateClassification,
    rejectClassification,
    revokeClassification,
  } = useAppState();
  const { showToast } = useToast();

  const [tab, setTab] = useState('Pending');
  const [search, setSearch] = useState('');
  const [dbFilter, setDbFilter] = useState('All');

  // Modals (D2 / D3) & Subpage (D4)
  const [editItem, setEditItem] = useState(null);
  const [editCategory, setEditCategory] = useState('Aadhaar');
  const [editSensitivity, setEditSensitivity] = useState('High');
  const [editNote, setEditNote] = useState('');

  const [rejectItem, setRejectItem] = useState(null);
  const [rejectReasonKey, setRejectReasonKey] = useState('Not sensitive');
  const [rejectCustom, setRejectCustom] = useState('');

  const [classifyItem, setClassifyItem] = useState(null);
  const [classifyChoice, setClassifyChoice] = useState('Date of birth');

  const pendingCount = classifications.filter((c) => c.status === 'Pending').length;
  const approvedCount = 47 + classifications.filter((c) => c.status === 'Approved').length;
  const rejectedCount = 2 + classifications.filter((c) => c.status === 'Rejected').length;
  const selectedCount = classifications.filter((c) => c.status === 'Pending' && c.selected).length;

  const filtered = classifications.filter((c) => {
    const matchTab = c.status === tab;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      c.column.toLowerCase().includes(q) ||
      c.table.toLowerCase().includes(q) ||
      c.suggestedType.toLowerCase().includes(q);
    const matchDb = dbFilter === 'All' || c.db === dbFilter;
    return matchTab && matchQ && matchDb;
  });

  // D4: Classify Unknown Column Full-Page Flow
  if (classifyItem) {
    return (
      <>
        <div>
          <button type="button" className="btn sec" style={{ height: 34, padding: '0 12px' }} onClick={() => setClassifyItem(null)}>
            <ArrowLeftIcon size={15} />
            <span>Back to Classification Review</span>
          </button>
        </div>

        <div className="ml-page-head">
          <div>
            <h1 className="ml-page-title">Classify column: <span className="m">{classifyItem.column}</span></h1>
            <div className="ml-page-sub">
              {classifyItem.db} · <span className="m">{classifyItem.table}</span> · Currently auto-redacted until you choose a PII category.
            </div>
          </div>
        </div>

        <div className="bx" style={{ padding: '24px 26px', maxWidth: 720 }}>
          <h2 className="t" style={{ marginBottom: 14 }}>Choose what kind of data this column holds</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 22 }}>
            {[
              'Date of birth',
              'Name',
              'Email',
              'Phone',
              'Address',
              'Aadhaar',
              'PAN',
              'Credit card',
              'Not sensitive',
            ].map((chip) => {
              const active = classifyChoice === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setClassifyChoice(chip)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: 8,
                    border: active ? '2px solid #0B1F4B' : '1px solid #CBD3E0',
                    background: active ? '#EAF0FB' : '#fff',
                    color: active ? '#0B1F4B' : '#0F1B33',
                    fontWeight: active ? 700 : 500,
                    fontSize: 13.5,
                    cursor: 'pointer',
                  }}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          <div className="ml-banner-info" style={{ marginBottom: 20 }}>
            <span>
              Masking policies for <b>{classifyChoice}</b> will apply immediately across all 7 banking roles.
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn pri"
              onClick={() => {
                approveClassification(classifyItem.id, currentUser.userName, classifyChoice);
                showToast(`Classified ${classifyItem.column} as ${classifyChoice}`);
                setClassifyItem(null);
              }}
            >
              Save classification
            </button>
            <button type="button" className="btn sec" onClick={() => setClassifyItem(null)}>
              Cancel
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Classification Review</h1>
          <div className="ml-page-sub">
            Confirm or adjust detected PII types so MaskLens applies the right masking policies.
          </div>
        </div>
        {tab === 'Pending' && (
          <button
            type="button"
            className="btn pri"
            disabled={selectedCount === 0}
            onClick={() => {
              const n = approveSelectedClassifications(currentUser.userName);
              showToast(`Approved ${n} selected column(s)`);
            }}
          >
            Approve selected ({selectedCount})
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="ml-tabs">
        {[
          { key: 'Pending', label: `Pending (${pendingCount})` },
          { key: 'Approved', label: `Approved (${approvedCount})` },
          { key: 'Rejected', label: `Rejected (${rejectedCount})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            className={`ml-tab ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'Pending' && classifications.some((c) => c.status === 'Pending' && c.suggestedType === 'Unclassified') && (
        <div className="ml-banner-amber">
          <span>
            <b>1 unclassified column (`dob`)</b> is automatically restricted and hidden from all user roles until classified.
          </span>
          <button
            type="button"
            className="btn sec"
            style={{ height: 32, padding: '0 12px' }}
            onClick={() => {
              const dob = classifications.find((c) => c.column === 'dob');
              if (dob) {
                setClassifyChoice('Date of birth');
                setClassifyItem(dob);
              }
            }}
          >
            Classify now
          </button>
        </div>
      )}

      {/* Search & DB Filter */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 340 }}>
          <SearchIcon
            size={17}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#5F6B7E' }}
          />
          <input
            className="in"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter column, table, or PII type..."
            style={{ paddingLeft: 38, height: 38 }}
          />
        </div>
        <select
          className="sel-native"
          value={dbFilter}
          onChange={(e) => setDbFilter(e.target.value)}
          aria-label="Filter by database"
          style={{ height: 38 }}
        >
          <option value="All">All databases</option>
          <option value="Core Banking">Core Banking</option>
          <option value="Loans">Loans</option>
        </select>
      </div>

      {/* Table */}
      <div className="bx ml-table-scroll">
        <div style={{ minWidth: 820 }}>
          <div className="row rh" style={{ gridTemplateColumns: tab === 'Pending' ? '36px 1.4fr 1.1fr .9fr .8fr 220px' : '1.5fr 1.1fr .9fr 1fr 130px' }}>
            {tab === 'Pending' && <span />}
            <span>Column</span>
            <span>Suggested type</span>
            <span>Confidence</span>
            <span>Sensitivity</span>
            <span>Actions</span>
          </div>

          {filtered.length === 0 ? (
            <div style={{ padding: '32px 22px', textAlign: 'center', color: '#5F6B7E' }}>
              No columns in {tab.toLowerCase()} queue.
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="row"
                style={{
                  gridTemplateColumns: tab === 'Pending' ? '36px 1.4fr 1.1fr .9fr .8fr 220px' : '1.5fr 1.1fr .9fr 1fr 130px',
                  background: item.suggestedType === 'Unclassified' && tab === 'Pending' ? '#FFFBF0' : '#fff',
                }}
              >
                {tab === 'Pending' && (
                  <Checkbox
                    checked={!!item.selected}
                    onChange={() => toggleClassificationSelect(item.id)}
                    ariaLabel={`Select ${item.column}`}
                  />
                )}
                <div>
                  <div className="m" style={{ fontWeight: 600 }}>{item.column}</div>
                  <div style={{ fontSize: 12, color: '#5F6B7E' }}>{item.db} · {item.table}</div>
                </div>
                <div>
                  {item.suggestedType === 'Unclassified' ? (
                    <MaskBadge mode="Needs review" />
                  ) : (
                    <span style={{ fontWeight: 600 }}>{item.suggestedType}</span>
                  )}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 52, height: 6, borderRadius: 3, background: '#EEF1F6', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${item.confidence}%`,
                          height: '100%',
                          background: item.confidence >= 85 ? '#0E7C73' : '#D97706',
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 600 }}>{item.confidence}%</span>
                  </div>
                </div>
                <span><MaskBadge mode={item.sensitivity} /></span>

                {tab === 'Pending' && (
                  <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {item.suggestedType === 'Unclassified' ? (
                      <button
                        type="button"
                        className="btn pri"
                        style={{ height: 30, padding: '0 12px', fontSize: 12.5 }}
                        onClick={() => {
                          setClassifyChoice('Date of birth');
                          setClassifyItem(item);
                        }}
                      >
                        Classify
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn pri"
                        style={{ height: 30, padding: '0 10px', fontSize: 12.5 }}
                        onClick={() => {
                          approveClassification(item.id, currentUser.userName);
                          showToast(`Approved ${item.column} as ${item.suggestedType}`);
                        }}
                      >
                        Approve
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn sec"
                      style={{ height: 30, padding: '0 10px', fontSize: 12.5 }}
                      onClick={() => {
                        setEditItem(item);
                        setEditCategory(item.suggestedType === 'Unclassified' ? 'Date of birth' : item.suggestedType);
                        setEditSensitivity(item.sensitivity);
                        setEditNote(item.note || '');
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn sec"
                      style={{ height: 30, padding: '0 10px', fontSize: 12.5, color: '#B42318' }}
                      onClick={() => {
                        setRejectItem(item);
                        setRejectReasonKey('Not sensitive');
                        setRejectCustom('');
                      }}
                    >
                      Reject
                    </button>
                  </span>
                )}

                {tab === 'Approved' && (
                  <button
                    type="button"
                    className="btn sec"
                    style={{ height: 30, padding: '0 12px', fontSize: 12.5 }}
                    onClick={() => {
                      revokeClassification(item.id);
                      showToast(`Moved ${item.column} back to Pending review`, { type: 'warning' });
                    }}
                  >
                    Revoke
                  </button>
                )}

                {tab === 'Rejected' && (
                  <button
                    type="button"
                    className="btn sec"
                    style={{ height: 30, padding: '0 12px', fontSize: 12.5 }}
                    onClick={() => {
                      revokeClassification(item.id);
                      showToast(`Reopened ${item.column} for review`);
                    }}
                  >
                    Reopen
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* D2 Edit Classification Modal */}
      <Modal
        open={!!editItem}
        onClose={() => setEditItem(null)}
        title={`Edit classification · ${editItem?.column}`}
        subtitle={`${editItem?.db} · ${editItem?.table}`}
        footer={
          <>
            <button type="button" className="btn sec" onClick={() => setEditItem(null)}>Cancel</button>
            <button
              type="button"
              className="btn pri"
              onClick={() => {
                updateClassification(editItem.id, {
                  suggestedType: editCategory,
                  sensitivity: editSensitivity,
                  note: editNote,
                });
                approveClassification(editItem.id, currentUser.userName, editCategory);
                showToast(`Updated and approved ${editItem.column} as ${editCategory}`);
                setEditItem(null);
              }}
            >
              Save and approve
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="fl" htmlFor="ed-cat">PII category</label>
            <select id="ed-cat" className="in sel-native" value={editCategory} onChange={(e) => setEditCategory(e.target.value)}>
              {PII_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="fl" htmlFor="ed-sens">Sensitivity level</label>
            <select id="ed-sens" className="in sel-native" value={editSensitivity} onChange={(e) => setEditSensitivity(e.target.value)}>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
              <option value="None">None</option>
            </select>
          </div>
          <div>
            <label className="fl" htmlFor="ed-note">Review note</label>
            <textarea id="ed-note" className="ta" rows={3} value={editNote} onChange={(e) => setEditNote(e.target.value)} />
          </div>
        </div>
      </Modal>

      {/* D3 Reject Suggestion Modal */}
      <Modal
        open={!!rejectItem}
        onClose={() => setRejectItem(null)}
        title={`Reject suggestion for ${rejectItem?.column}?`}
        footer={
          <>
            <button type="button" className="btn sec" onClick={() => setRejectItem(null)}>Cancel</button>
            <button
              type="button"
              className="btn danger-btn"
              onClick={() => {
                const finalReason = rejectReasonKey === 'Other reason' ? rejectCustom || 'Custom rejection' : rejectReasonKey;
                rejectClassification(rejectItem.id, finalReason, currentUser.userName);
                showToast(`Rejected suggestion for ${rejectItem.column}`, { type: 'warning' });
                setRejectItem(null);
              }}
            >
              Confirm reject
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 13.5, color: '#5F6B7E' }}>Tell MaskLens why this detection is incorrect:</div>
          {['Not sensitive', 'Wrong category', 'Other reason'].map((opt) => (
            <label
              key={opt}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 8,
                border: rejectReasonKey === opt ? '1.5px solid #0B1F4B' : '1px solid #CBD3E0',
                cursor: 'pointer',
              }}
            >
              <input
                type="radio"
                name="reject-reason"
                checked={rejectReasonKey === opt}
                onChange={() => setRejectReasonKey(opt)}
              />
              <span style={{ fontWeight: 500 }}>{opt}</span>
            </label>
          ))}
          {rejectReasonKey === 'Other reason' && (
            <textarea
              className="ta"
              rows={2}
              placeholder="Explain why..."
              value={rejectCustom}
              onChange={(e) => setRejectCustom(e.target.value)}
            />
          )}
          <div className="ml-banner-amber" style={{ fontSize: 12.5 }}>
            If marked Not sensitive, MaskLens will leave this column unmasked in future queries.
          </div>
        </div>
      </Modal>
    </>
  );
}


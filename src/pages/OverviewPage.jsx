import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { ROLES } from '../permissions/rbac';
import { MaskBadge, StatusDot } from '../components/ui/SharedUI';
import { TELLER_CUSTOMERS, BRANCH_STAFF_ACTIVITY, COMPLIANCE_REPORTS } from '../data/mockAudit';
import { APPROVED_DATASETS } from '../data/mockQueries';

export default function OverviewPage() {
  const { currentUser, roleId } = useAuth();
  const {
    pendingClassificationCount,
    customPolicies,
    accessRequests,
    connections,
    auditEvents,
    complaints,
    classifications,
    approveClassification,
    rejectClassification,
    showToast: _unused,
  } = useAppState();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Teller quick customer search on dashboard (T1)
  const [tellerSearch, setTellerSearch] = useState('');

  const pendingItems = classifications.filter((c) => c.status === 'Pending');
  const pendingReqCount = accessRequests.filter((r) => r.status === 'Pending').length;

  const firstName = currentUser.userName.split(' ')[0];

  return (
    <>
      {/* Header Greeting & Primary CTA per role */}
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Good morning, {firstName}</h1>
          <div className="ml-page-sub">{currentUser.bannerText}</div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {roleId === ROLES.SECURITY_ADMIN && (
            <>
              <button type="button" className="btn sec" onClick={() => navigate('/policies/new')}>
                Create policy
              </button>
              <button type="button" className="btn pri" onClick={() => navigate('/classification')}>
                Review pending ({pendingClassificationCount})
              </button>
            </>
          )}
          {roleId === ROLES.TELLER && (
            <button type="button" className="btn pri" onClick={() => navigate('/customer-lookup')}>
              Open Customer Lookup
            </button>
          )}
          {roleId === ROLES.CSO && (
            <button type="button" className="btn pri" onClick={() => navigate('/complaints')}>
              Open Complaints
            </button>
          )}
          {roleId === ROLES.BRANCH_MANAGER && (
            <button type="button" className="btn pri" onClick={() => navigate('/branch-reports')}>
              Open Branch Reports
            </button>
          )}
          {roleId === ROLES.DATA_ANALYST && (
            <button type="button" className="btn pri" onClick={() => navigate('/query')}>
              Open Query Workspace
            </button>
          )}
          {roleId === ROLES.AUDITOR && (
            <button type="button" className="btn pri" onClick={() => navigate('/audit')}>
              Run Verification Check
            </button>
          )}
          {roleId === ROLES.DBA && (
            <button type="button" className="btn pri" onClick={() => navigate('/connections/new')}>
              Add connection
            </button>
          )}
        </div>
      </div>

      {/* Role Scope Info Banner */}
      <div className="ml-banner-info">
        <span>
          Signed in as <b>{currentUser.userName}</b> ({currentUser.label}) · Scope: <b>{currentUser.branch}</b>. Raw unmasked PII is never exposed.
        </span>
        {roleId === ROLES.SECURITY_ADMIN && (
          <Link to="/navigation-matrix">View role permission map</Link>
        )}
      </div>

      {/* ROLE 7: SECURITY ADMINISTRATOR (Dashboard.dc.html) */}
      {roleId === ROLES.SECURITY_ADMIN && (
        <>
          <div className="bx ml-kpi-4">
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Pending approvals</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#92400E' }}>
                {pendingClassificationCount}
              </div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Detected PII columns</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Active policies</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>{10 + customPolicies.length}</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Across 7 banking roles</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Rejected attempts</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#B42318' }}>13</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Last 7 days</div>
            </div>
            <div style={{ padding: '18px 22px' }}>
              <div className="lb">Access requests</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>{pendingReqCount}</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>
                <Link to="/access-requests">Review queue</Link>
              </div>
            </div>
          </div>

          <div className="ml-grid-2-1">
            <div className="bx ml-table-scroll">
              <div className="hd" style={{ paddingBottom: 12 }}>
                <h2 className="t">Approval queue</h2>
                <Link to="/classification">View all ({pendingItems.length})</Link>
              </div>
              <div style={{ minWidth: 520 }}>
                <div className="row rh" style={{ gridTemplateColumns: '1.6fr 1fr .8fr 140px' }}>
                  <span>Column</span>
                  <span>Suggested as</span>
                  <span>Confidence</span>
                  <span>Action</span>
                </div>
                {pendingItems.slice(0, 4).map((item) => (
                  <div key={item.id} className="row" style={{ gridTemplateColumns: '1.6fr 1fr .8fr 140px' }}>
                    <div>
                      <div className="m" style={{ fontWeight: 600 }}>{item.column}</div>
                      <div style={{ fontSize: 12, color: '#5F6B7E' }}>{item.db} · {item.table}</div>
                    </div>
                    <span><MaskBadge mode={item.suggestedType === 'Unclassified' ? 'Needs review' : 'Partial'} /> <span style={{ marginLeft: 4 }}>{item.suggestedType}</span></span>
                    <span style={{ fontWeight: 600 }}>{item.confidence}%</span>
                    <span style={{ display: 'flex', gap: 6 }}>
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
                      <button
                        type="button"
                        className="btn sec"
                        style={{ height: 30, padding: '0 10px', fontSize: 12.5 }}
                        onClick={() => {
                          rejectClassification(item.id, 'Rejected from dashboard queue', currentUser.userName);
                          showToast(`Rejected ${item.column}`, { type: 'warning' });
                        }}
                      >
                        Reject
                      </button>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bx" style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="t">Security alerts</h2>
                <Link to="/security-monitoring">Monitor</Link>
              </div>
              <div className="ml-banner-red" style={{ padding: '10px 12px', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>High · 3 rejected queries in 10 minutes</div>
                <div style={{ fontSize: 12.5 }}>rahul.verma (Teller) tried reading unmasked Aadhaar at 09:58</div>
              </div>
              <div className="ml-banner-amber" style={{ padding: '10px 12px', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>Medium · Out-of-branch lookup blocked</div>
                <div style={{ fontSize: 12.5 }}>divya.n tried accessing Mumbai Fort branch at 08:47</div>
              </div>
              <button type="button" className="btn sec" onClick={() => navigate('/access-requests')}>
                Review access requests ({pendingReqCount})
              </button>
            </div>
          </div>

          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">Recent policy and access changes</h2>
              <Link to="/audit">Open Audit &amp; Verification</Link>
            </div>
            <div style={{ minWidth: 640 }}>
              <div className="row rh" style={{ gridTemplateColumns: '.9fr 1fr 1.6fr 1fr' }}>
                <span>When</span>
                <span>Who</span>
                <span>Change</span>
                <span>Status</span>
              </div>
              {auditEvents.slice(0, 4).map((ev) => (
                <div key={ev.id} className="row" style={{ gridTemplateColumns: '.9fr 1fr 1.6fr 1fr' }}>
                  <span style={{ color: '#5F6B7E' }}>{ev.when}</span>
                  <span style={{ fontWeight: 500 }}>{ev.who}</span>
                  <span>{ev.summary}</span>
                  <span><MaskBadge mode={ev.status} /></span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ROLE 1: TELLER (T1.dc.html) */}
      {roleId === ROLES.TELLER && (
        <>
          <div className="bx ml-kpi-4">
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Customers in Chennai Main</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>14,820</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Assigned branch scope</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Your lookups today</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>42</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>100% masked cleanly</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Masked fields</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>7</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Aadhaar, PAN, Card partial</div>
            </div>
            <div style={{ padding: '18px 22px' }}>
              <div className="lb">Access requests</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>{pendingReqCount}</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>1 pending Security Admin</div>
            </div>
          </div>

          <div className="bx" style={{ padding: '20px 24px' }}>
            <h2 className="t" style={{ marginBottom: 10 }}>Quick customer lookup (Chennai Main Branch)</h2>
            <div style={{ display: 'flex', gap: 10, maxWidth: 580 }}>
              <input
                className="in"
                value={tellerSearch}
                onChange={(e) => setTellerSearch(e.target.value)}
                placeholder="Search customer name, last 4 of account, or ID (e.g., Raj Kumar)..."
              />
              <button
                type="button"
                className="btn pri"
                onClick={() => navigate(`/customer-lookup?q=${encodeURIComponent(tellerSearch)}`)}
              >
                Search
              </button>
            </div>
          </div>

          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">Recent customer lookups</h2>
              <Link to="/customer-lookup">View all</Link>
            </div>
            <div style={{ minWidth: 620 }}>
              <div className="row rh" style={{ gridTemplateColumns: '1.2fr 1fr 1fr 1fr .8fr' }}>
                <span>Customer</span>
                <span>Account</span>
                <span>Aadhaar (Masked)</span>
                <span>Phone (Masked)</span>
                <span>Action</span>
              </div>
              {TELLER_CUSTOMERS.map((c) => (
                <div key={c.id} className="row" style={{ gridTemplateColumns: '1.2fr 1fr 1fr 1fr .8fr' }}>
                  <span style={{ fontWeight: 600 }}>{c.name}</span>
                  <span className="m">{c.accountNo}</span>
                  <span className="m">{c.aadhaarMasked}</span>
                  <span className="m">{c.phoneMasked}</span>
                  <Link to={`/customer-lookup?q=${encodeURIComponent(c.name)}`}>Open</Link>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ROLE 2: CUSTOMER SERVICE OFFICER (CS1.dc.html) */}
      {roleId === ROLES.CSO && (
        <>
          <div className="bx ml-kpi-4">
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Open complaints</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#92400E' }}>
                {complaints.filter((c) => c.status !== 'Resolved').length}
              </div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Chennai Main desk</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Profiles viewed today</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>29</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>PII masked automatically</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">SLA on track</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#0F6A43' }}>96%</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>24h resolution target</div>
            </div>
            <div style={{ padding: '18px 22px' }}>
              <div className="lb">Redacted fields</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>2</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Aadhaar &amp; Card hidden</div>
            </div>
          </div>

          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">Assigned customer complaints</h2>
              <Link to="/complaints">Open workbench</Link>
            </div>
            <div style={{ minWidth: 640 }}>
              <div className="row rh" style={{ gridTemplateColumns: '.7fr 1fr 1.8fr .8fr .8fr' }}>
                <span>Ticket</span>
                <span>Customer</span>
                <span>Subject</span>
                <span>Priority</span>
                <span>Status</span>
              </div>
              {complaints.map((c) => (
                <div key={c.id} className="row" style={{ gridTemplateColumns: '.7fr 1fr 1.8fr .8fr .8fr' }}>
                  <span className="m" style={{ fontWeight: 600 }}>{c.id}</span>
                  <span>{c.customer}</span>
                  <span>{c.subject}</span>
                  <span><MaskBadge mode={c.priority} /></span>
                  <span><MaskBadge mode={c.status} /></span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ROLE 3: BRANCH MANAGER (M1.dc.html) */}
      {roleId === ROLES.BRANCH_MANAGER && (
        <>
          <div className="bx ml-kpi-4">
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Branch staff active</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>14</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Chennai Main</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Lookups this week</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>412</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>All masked by role</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Needs attention</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#B42318' }}>1</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Out-of-branch attempt</div>
            </div>
            <div style={{ padding: '18px 22px' }}>
              <div className="lb">Branch compliance</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#0F6A43' }}>99.4%</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Above 98% target</div>
            </div>
          </div>

          <div className="ml-grid-2-1">
            <div className="bx" style={{ padding: '20px 24px' }}>
              <h2 className="t" style={{ marginBottom: 14 }}>Daily masked access volume — Chennai Main</h2>
              {[
                { day: 'Mon', count: 78, pct: 72 },
                { day: 'Tue', count: 94, pct: 86 },
                { day: 'Wed', count: 82, pct: 75 },
                { day: 'Thu', count: 108, pct: 98 },
                { day: 'Fri', count: 90, pct: 82 },
              ].map((b) => (
                <div key={b.day} style={{ display: 'grid', gridTemplateColumns: '48px 1fr 48px', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                  <span style={{ fontSize: 13, color: '#5F6B7E', fontWeight: 600 }}>{b.day}</span>
                  <div style={{ height: 10, borderRadius: 5, background: '#EEF1F6', overflow: 'hidden' }}>
                    <div style={{ width: `${b.pct}%`, height: '100%', background: '#0B1F4B', borderRadius: 5 }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, textAlign: 'right' }}>{b.count}</span>
                </div>
              ))}
            </div>

            <div className="bx" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="t">Needs attention</h2>
              <div className="ml-banner-amber" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                <b>Out-of-branch access blocked</b>
                <span>Divya N (Teller) attempted Mumbai Fort branch customer record at 08:47.</span>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn sec" onClick={() => navigate('/staff-activity')}>
                  Review staff activity
                </button>
                <button type="button" className="btn sec" onClick={() => navigate('/out-of-branch-blocked')}>
                  Test boundary guard
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ROLE 4: DATA ANALYST (A1x.dc.html) */}
      {roleId === ROLES.DATA_ANALYST && (
        <>
          <div className="bx ml-kpi-4">
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Approved datasets</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>{APPROVED_DATASETS.length}</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Ready for SQL SELECT</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Queries this week</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>18</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>All results masked</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Hashed join keys</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#5B21B6' }}>4</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Consistent across tables</div>
            </div>
            <div style={{ padding: '18px 22px' }}>
              <div className="lb">Blocked fields</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>6</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Aadhaar, PAN, Card</div>
            </div>
          </div>

          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">Approved analytical datasets</h2>
              <Link to="/datasets">Browse all</Link>
            </div>
            <div style={{ minWidth: 600 }}>
              <div className="row rh" style={{ gridTemplateColumns: '1.4fr 1fr .8fr 1fr 110px' }}>
                <span>Dataset</span>
                <span>Source DB</span>
                <span>Rows</span>
                <span>Updated</span>
                <span>Action</span>
              </div>
              {APPROVED_DATASETS.map((ds) => (
                <div key={ds.id} className="row" style={{ gridTemplateColumns: '1.4fr 1fr .8fr 1fr 110px' }}>
                  <div>
                    <div className="m" style={{ fontWeight: 600 }}>{ds.schema}.{ds.name}</div>
                    <div style={{ fontSize: 12, color: '#5F6B7E' }}>{ds.description}</div>
                  </div>
                  <span>{ds.sourceDb}</span>
                  <span>{ds.rows}</span>
                  <span>{ds.updated}</span>
                  <button
                    type="button"
                    className="btn sec"
                    style={{ height: 32, padding: '0 12px', fontSize: 12.5 }}
                    onClick={() => navigate(`/query?dataset=${ds.name}`)}
                  >
                    Query
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ROLE 5: AUDITOR (U1.dc.html) */}
      {roleId === ROLES.AUDITOR && (
        <>
          <div className="bx ml-kpi-4">
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Logged events (24h)</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>1,284</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Immutable ledger</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Verification status</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#0F6A43' }}>Passed</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>All row counts match</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Rejected attempts (7d)</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#B42318' }}>13</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Prevented automatically</div>
            </div>
            <div style={{ padding: '18px 22px' }}>
              <div className="lb">Compliance reports</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>{COMPLIANCE_REPORTS.length}</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>RBI &amp; ISO ready</div>
            </div>
          </div>

          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">Latest audit events</h2>
              <Link to="/audit">View full audit log</Link>
            </div>
            <div style={{ minWidth: 640 }}>
              <div className="row rh" style={{ gridTemplateColumns: '.8fr 1fr 1.6fr 1fr .8fr' }}>
                <span>Event ID</span>
                <span>Actor</span>
                <span>Summary</span>
                <span>Status</span>
                <span>When</span>
              </div>
              {auditEvents.map((ev) => (
                <div key={ev.id} className="row" style={{ gridTemplateColumns: '.8fr 1fr 1.6fr 1fr .8fr' }}>
                  <Link to={`/audit/${ev.id}`} className="m">{ev.id}</Link>
                  <span>{ev.who}</span>
                  <span>{ev.summary}</span>
                  <span><MaskBadge mode={ev.status} /></span>
                  <span style={{ color: '#5F6B7E' }}>{ev.when}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ROLE 6: DBA (X1.dc.html) */}
      {roleId === ROLES.DBA && (
        <>
          <div className="bx ml-kpi-4">
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Connected databases</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>{connections.length}</div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Read-only credentials</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Tables scanned</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>
                {connections.reduce((acc, c) => acc + c.tables, 0)}
              </div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Across 6 schemas</div>
            </div>
            <div style={{ padding: '18px 22px', borderRight: '1px solid #EEF1F6' }}>
              <div className="lb">Sensitive columns</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4 }}>
                {connections.reduce((acc, c) => acc + c.sensitiveCols, 0)}
              </div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>Sample values hidden</div>
            </div>
            <div style={{ padding: '18px 22px' }}>
              <div className="lb">Waiting Security Admin</div>
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 4, color: '#92400E' }}>
                {pendingClassificationCount}
              </div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 2 }}>New PII detections</div>
            </div>
          </div>

          <div className="bx ml-table-scroll">
            <div className="hd" style={{ paddingBottom: 12 }}>
              <h2 className="t">Connected databases</h2>
              <Link to="/connections">Manage connections</Link>
            </div>
            <div style={{ minWidth: 640 }}>
              <div className="row rh" style={{ gridTemplateColumns: '1.3fr .8fr .7fr .9fr .9fr 100px' }}>
                <span>Connection</span>
                <span>Type</span>
                <span>Tables</span>
                <span>Status</span>
                <span>Last scan</span>
                <span>Action</span>
              </div>
              {connections.map((c) => (
                <div key={c.id} className="row" style={{ gridTemplateColumns: '1.3fr .8fr .7fr .9fr .9fr 100px' }}>
                  <div>
                    <Link to={`/connections/${c.id}`} style={{ fontWeight: 600 }}>{c.name}</Link>
                    <div className="m" style={{ fontSize: 12, color: '#5F6B7E' }}>{c.host}</div>
                  </div>
                  <span>
                    <span className="tech" style={{ background: c.typeBg, color: c.typeColor }}>{c.type}</span>
                  </span>
                  <span>{c.tables}</span>
                  <span><StatusDot label={c.status} color={c.statusColor} /></span>
                  <span style={{ color: '#5F6B7E' }}>{c.lastScan}</span>
                  <button
                    type="button"
                    className="btn sec"
                    style={{ height: 32, padding: '0 10px', fontSize: 12.5 }}
                    onClick={() => navigate(`/discovery?conn=${c.id}`)}
                  >
                    Scan
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}


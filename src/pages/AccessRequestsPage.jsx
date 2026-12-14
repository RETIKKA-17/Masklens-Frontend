import React from 'react';
import { useAppState } from '../context/AppStateContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MaskBadge } from '../components/ui/SharedUI';

// Implements S2.dc.html (User Management / Access Requests)
export default function AccessRequestsPage() {
  const { currentUser } = useAuth();
  const { accessRequests, decideAccessRequest } = useAppState();
  const { showToast } = useToast();

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Access Requests</h1>
          <div className="ml-page-sub">
            Time-limited requests to see a value that is hidden for a role.
          </div>
        </div>
      </div>

      <div className="ml-grid-24-1">
        <div className="bx ml-table-scroll">
          <div className="hd" style={{ paddingBottom: 12 }}>
            <h2 className="t">Waiting for a decision</h2>
          </div>
          <div style={{ minWidth: 660 }}>
            <div className="row rh" style={{ gridTemplateColumns: '1fr 1.4fr 1.4fr .8fr 156px' }}>
              <span>Requested by</span>
              <span>What they want</span>
              <span>Reason</span>
              <span>Asked</span>
              <span>Decision</span>
            </div>
            {accessRequests.map((req) => (
              <div
                key={req.id}
                className="row"
                style={{ gridTemplateColumns: '1fr 1.4fr 1.4fr .8fr 156px' }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{req.requestedBy}</div>
                  <div style={{ fontSize: 12.5, color: '#5F6B7E' }}>{req.role}</div>
                </div>
                <span className="m" style={{ fontSize: 12.5 }}>{req.target}</span>
                <span>“{req.reason}”</span>
                <span style={{ color: '#5F6B7E' }}>{req.asked}</span>
                <span>
                  {req.status === 'Pending' ? (
                    <span style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn pri"
                        style={{ height: 32, padding: '0 12px', fontSize: 12.5 }}
                        disabled={req.requestedBy === currentUser.userName}
                        onClick={() => {
                          decideAccessRequest(req.id, 'Approved', currentUser.userName);
                          showToast(`Approved time-limited request ${req.id}`);
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn sec"
                        style={{ height: 32, padding: '0 12px', fontSize: 12.5 }}
                        onClick={() => {
                          decideAccessRequest(req.id, 'Denied', currentUser.userName);
                          showToast(`Denied request ${req.id}`, { type: 'warning' });
                        }}
                      >
                        Deny
                      </button>
                    </span>
                  ) : (
                    <MaskBadge mode={req.status} />
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bx" style={{ padding: '20px 24px' }}>
          <h2 className="t" style={{ marginBottom: 8 }}>If you approve</h2>
          <div style={{ fontSize: 13.5, lineHeight: 1.75, color: '#3B475C' }}>
            Access is limited to the field and period requested.<br />
            It ends automatically.<br />
            Every view is recorded in the audit log.<br />
            You cannot approve your own request.
          </div>
        </div>
      </div>
    </>
  );
}


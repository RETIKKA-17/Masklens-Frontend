import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../context/ToastContext';
import { ROLE_LIST, ROLE_META } from '../permissions/rbac';
import { ROLE_PERMISSION_MATRIX } from '../data/mockUsers';
import { MATRIX_ROLES } from '../data/mockPolicies';
import { MaskBadge, Modal, Toggle } from '../components/ui/SharedUI';
import { ArrowLeftIcon, CheckIcon, PlusIcon, SearchIcon } from '../components/Icons';

// Implements Users.dc.html, G1 (Full-page Add user), UserDetail.dc.html, G2 (Roles & Permissions), G3 (Deactivate modal)
export default function UsersPage({ view = 'list' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { users, addUser, updateUser } = useAppState();
  const { showToast } = useToast();

  const [tab, setTab] = useState('Users');
  const [search, setSearch] = useState('');

  // Quick inline Add User card state
  const [quickName, setQuickName] = useState('');
  const [quickEmail, setQuickEmail] = useState('');
  const [quickRole, setQuickRole] = useState('teller');
  const [quickBranch, setQuickBranch] = useState('Chennai Main');

  // Full Add User page (G1)
  const [fullActive, setFullActive] = useState(true);

  // Deactivate confirmation modal (G3)
  const [deactivateTarget, setDeactivateTarget] = useState(null);

  // New Role modal (G2)
  const [newRoleModal, setNewRoleModal] = useState(false);
  const [customRoleName, setCustomRoleName] = useState('');

  // User Detail view (/users/:id)
  if (view === 'detail') {
    const user = users.find((u) => u.id === id) || users[0];
    return (
      <>
        <div>
          <button type="button" className="btn sec" style={{ height: 34, padding: '0 12px' }} onClick={() => navigate('/users')}>
            <ArrowLeftIcon size={15} />
            <span>Back to User Management</span>
          </button>
        </div>

        <div className="ml-page-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: '#0B1F4B',
                color: '#fff',
                fontWeight: 700,
                fontSize: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {user.initials}
            </div>
            <div>
              <h1 className="ml-page-title" style={{ marginBottom: 2 }}>{user.name}</h1>
              <div className="ml-page-sub">{user.email} · {user.roleLabel} · {user.branch}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn sec"
              onClick={() => {
                if (user.active) setDeactivateTarget(user);
                else {
                  updateUser(user.id, { active: true });
                  showToast(`Activated ${user.name}`);
                }
              }}
            >
              {user.active ? 'Deactivate user' : 'Activate user'}
            </button>
          </div>
        </div>

        <div className="ml-grid-2-1">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="bx" style={{ padding: '20px 24px' }}>
              <h2 className="t" style={{ marginBottom: 14 }}>Account status &amp; role</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', rowGap: 10, fontSize: 13.5 }}>
                <span className="lb">Status</span>
                <span><MaskBadge mode={user.active ? 'Active' : 'Inactive'} /></span>
                <span className="lb">Role</span>
                <span>{user.roleLabel}</span>
                <span className="lb">Branch scope</span>
                <span>{user.branch}</span>
                <span className="lb">Two-factor auth</span>
                <span>{user.twoFactor ? 'Enabled (Authenticator)' : 'Not configured'}</span>
                <span className="lb">Last sign in</span>
                <span>{user.lastSignIn}</span>
              </div>
            </div>

            <div className="bx ml-table-scroll">
              <div className="hd" style={{ paddingBottom: 12 }}>
                <h2 className="t">Recent activity</h2>
              </div>
              <div style={{ minWidth: 440 }}>
                <div className="row rh" style={{ gridTemplateColumns: '.7fr 1.8fr .8fr' }}>
                  <span>When</span><span>Action</span><span>Result</span>
                </div>
                {user.recentActivity.map((act, i) => (
                  <div key={i} className="row" style={{ gridTemplateColumns: '.7fr 1.8fr .8fr' }}>
                    <span style={{ color: '#5F6B7E' }}>{act.time}</span>
                    <span>{act.action}</span>
                    <span><MaskBadge mode={act.status} /></span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bx" style={{ padding: '20px 22px' }}>
            <h2 className="t" style={{ marginBottom: 10 }}>Role masking summary</h2>
            <div style={{ fontSize: 13.5, color: '#3B475C', lineHeight: 1.7 }}>
              {ROLE_META[user.role]?.bannerText || 'Role policies enforced automatically.'}
            </div>
          </div>
        </div>

        <Modal
          open={!!deactivateTarget}
          onClose={() => setDeactivateTarget(null)}
          title={`Deactivate ${deactivateTarget?.name}?`}
          footer={
            <>
              <button type="button" className="btn sec" onClick={() => setDeactivateTarget(null)}>Cancel</button>
              <button
                type="button"
                className="btn danger-btn"
                onClick={() => {
                  updateUser(deactivateTarget.id, { active: false });
                  showToast(`${deactivateTarget.name} deactivated`, { type: 'warning' });
                  setDeactivateTarget(null);
                }}
              >
                Deactivate
              </button>
            </>
          }
        >
          {deactivateTarget?.name} will be signed out immediately and cannot run lookups or queries until reactivated. Audit logs are preserved.
        </Modal>
      </>
    );
  }

  // Full-page Add User Form (G1)
  if (view === 'new') {
    const handleFullCreate = (e) => {
      e.preventDefault();
      if (!quickName.trim() || !quickEmail.includes('@')) {
        showToast('Enter full name and a valid bank email.', { type: 'error' });
        return;
      }
      const created = addUser({
        name: quickName.trim(),
        email: quickEmail.trim(),
        role: quickRole,
        roleLabel: ROLE_META[quickRole].label,
        branch: quickBranch,
        active: fullActive,
      });
      showToast(`Created user ${created.name}`);
      navigate(`/users/${created.id}`);
    };

    return (
      <>
        <div>
          <button type="button" className="btn sec" style={{ height: 34, padding: '0 12px' }} onClick={() => navigate('/users')}>
            <ArrowLeftIcon size={15} />
            <span>Back to User Management</span>
          </button>
        </div>

        <div className="ml-page-head">
          <div>
            <h1 className="ml-page-title">Add new user</h1>
            <div className="ml-page-sub">Assign one of the seven banking roles and define branch boundaries.</div>
          </div>
        </div>

        <form onSubmit={handleFullCreate} className="bx" style={{ padding: '24px 26px', maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="ml-grid-1-1">
            <div>
              <label className="fl" htmlFor="g1-name">Full name</label>
              <input id="g1-name" className="in" value={quickName} onChange={(e) => setQuickName(e.target.value)} placeholder="e.g., Kavitha S" />
            </div>
            <div>
              <label className="fl" htmlFor="g1-email">Bank email</label>
              <input id="g1-email" type="email" className="in" value={quickEmail} onChange={(e) => setQuickEmail(e.target.value)} placeholder="kavitha.s@bank.com" />
            </div>
          </div>

          <div>
            <div className="fl">Assign role</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
              {ROLE_LIST.map((r) => (
                <label
                  key={r.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 9,
                    border: quickRole === r.id ? '2px solid #0B1F4B' : '1px solid #CBD3E0',
                    background: quickRole === r.id ? '#F4F7FC' : '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    gap: 8,
                    alignItems: 'flex-start',
                  }}
                >
                  <input type="radio" name="g1-role" checked={quickRole === r.id} onChange={() => setQuickRole(r.id)} style={{ marginTop: 3 }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{r.label}</div>
                    <div style={{ fontSize: 11.5, color: '#5F6B7E' }}>{r.switchSubtitle}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="ml-grid-1-1">
            <div>
              <label className="fl" htmlFor="g1-branch">Branch scope</label>
              <select id="g1-branch" className="in sel-native" value={quickBranch} onChange={(e) => setQuickBranch(e.target.value)}>
                <option value="Chennai Main">Chennai Main</option>
                <option value="Bengaluru South">Bengaluru South</option>
                <option value="Mumbai Fort">Mumbai Fort</option>
                <option value="All branches">All branches</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 22 }}>
              <span style={{ fontWeight: 600 }}>Activate account immediately</span>
              <Toggle checked={fullActive} onChange={setFullActive} label="Activate immediately" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn pri">Create user</button>
            <button type="button" className="btn sec" onClick={() => navigate('/users')}>Cancel</button>
          </div>
        </form>
      </>
    );
  }

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.roleLabel.toLowerCase().includes(q) ||
      u.branch.toLowerCase().includes(q)
    );
  });

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!quickName.trim() || !quickEmail.includes('@')) {
      showToast('Enter a valid name and bank email.', { type: 'error' });
      return;
    }
    const created = addUser({
      name: quickName.trim(),
      email: quickEmail.trim(),
      role: quickRole,
      roleLabel: ROLE_META[quickRole].label,
      branch: quickBranch,
      active: true,
    });
    setQuickName('');
    setQuickEmail('');
    showToast(`Added ${created.name} as ${created.roleLabel}`);
  };

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">User Management</h1>
          <div className="ml-page-sub">
            Assign banking roles, manage branch boundaries, and audit capability permissions.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {tab === 'Roles' && (
            <button type="button" className="btn sec" onClick={() => setNewRoleModal(true)}>
              <PlusIcon size={15} />
              <span>New role</span>
            </button>
          )}
          <button type="button" className="btn pri" onClick={() => navigate('/users/new')}>
            <PlusIcon size={15} />
            <span>Add user</span>
          </button>
        </div>
      </div>

      <div className="ml-tabs">
        {['Users', 'Roles & Permissions'].map((t) => (
          <button
            key={t}
            type="button"
            className={`ml-tab ${tab === (t.startsWith('Roles') ? 'Roles' : 'Users') ? 'active' : ''}`}
            onClick={() => setTab(t.startsWith('Roles') ? 'Roles' : 'Users')}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Users' && (
        <>
          <div style={{ position: 'relative', maxWidth: 340 }}>
            <SearchIcon size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#5F6B7E' }} />
            <input
              className="in"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users, roles, branches..."
              style={{ paddingLeft: 38, height: 38 }}
            />
          </div>

          <div className="ml-grid-24-1">
            <div className="bx ml-table-scroll">
              <div style={{ minWidth: 660 }}>
                <div className="row rh" style={{ gridTemplateColumns: '1.3fr 1.2fr .9fr .7fr .9fr' }}>
                  <span>User</span><span>Role</span><span>Branch</span><span>Active</span><span>Actions</span>
                </div>
                {filteredUsers.map((u) => (
                  <div key={u.id} className="row" style={{ gridTemplateColumns: '1.3fr 1.2fr .9fr .7fr .9fr' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          background: '#EAF0FB',
                          color: '#0B1F4B',
                          fontWeight: 700,
                          fontSize: 11.5,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flex: 'none',
                        }}
                      >
                        {u.initials}
                      </div>
                      <div>
                        <Link to={`/users/${u.id}`} style={{ fontWeight: 600 }}>{u.name}</Link>
                        <div style={{ fontSize: 12, color: '#5F6B7E' }}>{u.email}</div>
                      </div>
                    </div>

                    <select
                      className="sel-native"
                      style={{ height: 34, fontSize: 12.5 }}
                      value={u.role}
                      aria-label={`Change role for ${u.name}`}
                      onChange={(e) => {
                        const r = e.target.value;
                        updateUser(u.id, { role: r, roleLabel: ROLE_META[r].label });
                        showToast(`Updated ${u.name}'s role to ${ROLE_META[r].label}`);
                      }}
                    >
                      {ROLE_LIST.map((r) => (
                        <option key={r.id} value={r.id}>{r.label}</option>
                      ))}
                    </select>

                    <span style={{ fontSize: 13 }}>{u.branch}</span>

                    <span>
                      <Toggle
                        checked={u.active}
                        label={`Toggle active status for ${u.name}`}
                        onChange={(val) => {
                          if (!val) {
                            setDeactivateTarget(u);
                          } else {
                            updateUser(u.id, { active: true });
                            showToast(`Activated ${u.name}`);
                          }
                        }}
                      />
                    </span>

                    <Link to={`/users/${u.id}`}>View</Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Inline Add User Card */}
            <form onSubmit={handleQuickAdd} className="bx" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="t">Quick add user</h2>
              <div>
                <label className="fl" htmlFor="qa-name">Full name</label>
                <input id="qa-name" className="in" value={quickName} onChange={(e) => setQuickName(e.target.value)} placeholder="Ananya Krishnan" />
              </div>
              <div>
                <label className="fl" htmlFor="qa-email">Bank email</label>
                <input id="qa-email" type="email" className="in" value={quickEmail} onChange={(e) => setQuickEmail(e.target.value)} placeholder="ananya.k@bank.com" />
              </div>
              <div>
                <label className="fl" htmlFor="qa-role">Role</label>
                <select id="qa-role" className="in sel-native" value={quickRole} onChange={(e) => setQuickRole(e.target.value)}>
                  {ROLE_LIST.map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="fl" htmlFor="qa-branch">Branch</label>
                <select id="qa-branch" className="in sel-native" value={quickBranch} onChange={(e) => setQuickBranch(e.target.value)}>
                  <option value="Chennai Main">Chennai Main</option>
                  <option value="Bengaluru South">Bengaluru South</option>
                  <option value="All branches">All branches</option>
                </select>
              </div>
              <button type="submit" className="btn pri" style={{ marginTop: 4 }}>Add user</button>
            </form>
          </div>
        </>
      )}

      {/* G2 Roles & Permissions Matrix */}
      {tab === 'Roles' && (
        <div className="bx ml-table-scroll">
          <div style={{ minWidth: 820 }}>
            <div className="row rh" style={{ gridTemplateColumns: '2.2fr repeat(7, 1fr)' }}>
              <span>Capability</span>
              {MATRIX_ROLES.map((r) => (
                <span key={r.id} style={{ textAlign: 'center' }}>{r.label}</span>
              ))}
            </div>
            {ROLE_PERMISSION_MATRIX.map((row) => (
              <div key={row.capability} className="row" style={{ gridTemplateColumns: '2.2fr repeat(7, 1fr)' }}>
                <span style={{ fontWeight: 500 }}>{row.capability}</span>
                {row.roles.map((ok, i) => (
                  <span key={i} style={{ display: 'flex', justifyContent: 'center' }}>
                    {ok ? (
                      <span
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          background: '#E9F7EF',
                          color: '#0F6A43',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <CheckIcon size={14} />
                      </span>
                    ) : (
                      <span style={{ color: '#9AA5B8' }}>—</span>
                    )}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={!!deactivateTarget}
        onClose={() => setDeactivateTarget(null)}
        title={`Deactivate ${deactivateTarget?.name}?`}
        footer={
          <>
            <button type="button" className="btn sec" onClick={() => setDeactivateTarget(null)}>Cancel</button>
            <button
              type="button"
              className="btn danger-btn"
              onClick={() => {
                updateUser(deactivateTarget.id, { active: false });
                showToast(`${deactivateTarget.name} deactivated`, { type: 'warning' });
                setDeactivateTarget(null);
              }}
            >
              Deactivate user
            </button>
          </>
        }
      >
        This immediately blocks sign-in and active sessions for <b>{deactivateTarget?.name}</b>. Historical audit events remain immutable.
      </Modal>

      <Modal
        open={newRoleModal}
        onClose={() => setNewRoleModal(false)}
        title="Custom role request"
        footer={
          <>
            <button type="button" className="btn sec" onClick={() => setNewRoleModal(false)}>Cancel</button>
            <button
              type="button"
              className="btn pri"
              onClick={() => {
                if (!customRoleName.trim()) return;
                setNewRoleModal(false);
                showToast(`Drafted custom role template "${customRoleName.trim()}" (requires Compliance sign-off)`);
                setCustomRoleName('');
              }}
            >
              Submit draft
            </button>
          </>
        }
      >
        <div style={{ fontSize: 13.5, color: '#5F6B7E', marginBottom: 12 }}>
          Core 7 banking roles are fixed by bank security baseline. Custom sub-roles require compliance approval.
        </div>
        <label className="fl" htmlFor="new-role-name">Role name</label>
        <input id="new-role-name" className="in" value={customRoleName} onChange={(e) => setCustomRoleName(e.target.value)} placeholder="e.g., Regional Fraud Reviewer" />
      </Modal>
    </>
  );
}


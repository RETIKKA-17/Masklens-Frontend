import React, { createContext, useCallback, useContext, useState } from 'react';
import { ROLES, ROLE_META } from '../permissions/rbac';

const AuthContext = createContext(null);

const STORAGE_KEY = 'masklens_auth_session';

function loadInitialSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.isAuthenticated && ROLE_META[parsed.roleId]) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    isAuthenticated: false,
    pendingTwoFactor: null,
    roleId: ROLES.SECURITY_ADMIN,
    environment: 'Production',
    orgName: 'First National Bank',
  };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadInitialSession);

  const persist = (next) => {
    setAuth(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const beginSignIn = useCallback(({ emailOrUser, roleId = ROLES.SECURITY_ADMIN, skipTwoFactor = false }) => {
    const matchedRole =
      Object.values(ROLE_META).find(
        (r) => r.email.toLowerCase() === (emailOrUser || '').trim().toLowerCase()
      )?.id || roleId;

    if (skipTwoFactor) {
      const next = {
        isAuthenticated: true,
        pendingTwoFactor: null,
        roleId: matchedRole,
        environment: 'Production',
        orgName: 'First National Bank',
      };
      persist(next);
      return { step: 'authenticated', roleId: matchedRole };
    }

    const next = {
      isAuthenticated: false,
      pendingTwoFactor: {
        email: emailOrUser || ROLE_META[matchedRole].email,
        roleId: matchedRole,
      },
      roleId: matchedRole,
      environment: 'Production',
      orgName: 'First National Bank',
    };
    setAuth(next);
    return { step: '2fa', roleId: matchedRole };
  }, []);

  const verifyTwoFactor = useCallback(
    (code) => {
      const clean = (code || '').replace(/\s/g, '');
      if (clean.length !== 6) {
        return { ok: false, error: 'Enter the 6-digit verification code.' };
      }
      if (clean !== '123456') {
        return { ok: false, error: 'Incorrect verification code. Use default OTP 123456.' };
      }
      const targetRole = auth.pendingTwoFactor?.roleId || auth.roleId || ROLES.SECURITY_ADMIN;
      const next = {
        isAuthenticated: true,
        pendingTwoFactor: null,
        roleId: targetRole,
        environment: auth.environment || 'Production',
        orgName: 'First National Bank',
      };
      persist(next);
      return { ok: true, roleId: targetRole };
    },
    [auth]
  );

  const switchRole = useCallback(
    (newRoleId) => {
      if (!ROLE_META[newRoleId]) return;
      const next = {
        ...auth,
        isAuthenticated: true,
        roleId: newRoleId,
      };
      persist(next);
    },
    [auth]
  );

  const setEnvironment = useCallback(
    (env) => {
      const next = { ...auth, environment: env };
      persist(next);
    },
    [auth]
  );

  const signOut = useCallback(() => {
    const next = {
      isAuthenticated: false,
      pendingTwoFactor: null,
      roleId: ROLES.SECURITY_ADMIN,
      environment: 'Production',
      orgName: 'First National Bank',
    };
    setAuth(next);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const currentUser = ROLE_META[auth.roleId] || ROLE_META[ROLES.SECURITY_ADMIN];

  return (
    <AuthContext.Provider
      value={{
        ...auth,
        currentUser,
        beginSignIn,
        verifyTwoFactor,
        switchRole,
        setEnvironment,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}


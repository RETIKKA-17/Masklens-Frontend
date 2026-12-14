import React from 'react';
import { useAuth } from '../context/AuthContext';
import { canAccessRoute, getRouteDisplayName } from '../permissions/rbac';
import { AccessDeniedView } from '../components/ui/SharedUI';

export default function ProtectedRoute({ path, children }) {
  const { roleId } = useAuth();

  if (!canAccessRoute(roleId, path)) {
    return <AccessDeniedView pageTitle={getRouteDisplayName(path)} roleId={roleId} />;
  }

  return children;
}


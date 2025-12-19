"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  fetchCurrentUser,
  refreshSession,
  logoutUser,
} from '@/lib/features/auth/authSlice';
import type { UserRole } from '@/lib/features/auth/authSlice';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { user, status, error } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // On first mount, try to hydrate auth state from cookies.
    // You can swap this to `refreshSession()` if you prefer explicit refresh.
    if (status === 'idle') {
      void dispatch(fetchCurrentUser());
    }
  }, [dispatch, status]);

  const isAuthenticated = !!user;
  const isLoading = status === 'loading';

  return {
    user,
    status,
    error,
    isAuthenticated,
    isLoading,
    logout: () => dispatch(logoutUser()),
    refresh: () => dispatch(refreshSession()),
  };
};

interface RequireAuthProps {
  children: React.ReactNode;
  redirectTo?: string;
}

/**
 * Simple client-side guard for authenticated-only UI.
 * Wrap protected pages or components with this.
 */
export const RequireAuth = ({
  children,
  redirectTo = '/login',
}: RequireAuthProps) => {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, redirectTo, router]);

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
};

interface RequireRoleProps {
  children: React.ReactNode;
  roles: UserRole[]; // allowed roles
  redirectTo?: string;
}

/**
 * Role-based guard. Use roles from your NestJS JWT (already on `user.role`).
 */
export const RequireRole = ({
  children,
  roles,
  redirectTo,
}: RequireRoleProps) => {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();

  const isAllowed =
    isAuthenticated && user && roles.includes(user.role as UserRole);

  useEffect(() => {
    if (!isLoading && !isAllowed && redirectTo) {
      router.push(redirectTo);
    }
  }, [isAllowed, isLoading, redirectTo, router]);

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!isAllowed) {
    return <p>Unauthorized</p>;
  }

  return <>{children}</>;
};



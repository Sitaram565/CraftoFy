import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, type AuthUser } from "./auth-api";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  offline: boolean;
  login(input: { email: string; password: string }): Promise<AuthUser>;
  signup(input: { name: string; email: string; phone: string; password: string }): Promise<AuthUser>;
  logout(): Promise<void>;
  updateProfile(input: Partial<Pick<AuthUser, "name" | "email" | "phone" | "dob" | "gender">>): Promise<AuthUser>;
  changePassword(input: { currentPassword: string; newPassword: string }): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    try { window.localStorage.removeItem("craftofy_user"); } catch { /* Storage may be unavailable. */ }
    let active = true;
    void authApi.me().then(({ user: currentUser }) => {
      if (!active) return;
      setUser(currentUser);
      setOffline(false);
    }).catch((error: unknown) => {
      if (!active) return;
      setUser(null);
      setOffline(!(error instanceof Error && "status" in error && error.status === 401));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const login = useCallback(async (input: { email: string; password: string }) => {
    const result = await authApi.login(input);
    setUser(result.user);
    setOffline(false);
    return result.user;
  }, []);

  const signup = useCallback(async (input: { name: string; email: string; phone: string; password: string }) => {
    const result = await authApi.signup(input);
    setUser(result.user);
    setOffline(false);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } finally { setUser(null); }
  }, []);

  const updateProfile = useCallback(async (input: Partial<Pick<AuthUser, "name" | "email" | "phone" | "dob" | "gender">>) => {
    const result = await authApi.updateProfile(input);
    setUser(result.user);
    setOffline(false);
    return result.user;
  }, []);

  const changePassword = useCallback(async (input: { currentPassword: string; newPassword: string }) => {
    await authApi.changePassword(input);
    setOffline(false);
  }, []);

  const value = useMemo(() => ({ user, loading, offline, login, signup, logout, updateProfile, changePassword }),
    [user, loading, offline, login, signup, logout, updateProfile, changePassword]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}

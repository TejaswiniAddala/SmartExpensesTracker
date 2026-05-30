import React, { createContext, useEffect, useState } from "react";
import api from "../api/apiClient";
import { IUser } from "../types";

interface AuthContextProps {
  user: IUser | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextProps>({
  user: null,
  loading: true,
  login: async () => {},
  logout: () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get("/auth/profile");
      setUser({ id: data._id || data.id, name: data.name, email: data.email, avatar: data.avatar, role: data.role });
    } catch {
      setUser(null);
      localStorage.removeItem("set_token");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (localStorage.getItem("set_token")) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (token: string) => {
    localStorage.setItem("set_token", token);
    await fetchProfile();
  };

  const logout = () => {
    localStorage.removeItem("set_token");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
};

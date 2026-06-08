import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as api from "./api";

interface AuthCtx {
  user: api.User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<api.User>;
  register: (input: Parameters<typeof api.register>[0]) => Promise<api.User>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<api.User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.me().then(u => { setUser(u); setLoading(false); });
  }, []);

  return (
    <Ctx.Provider
      value={{
        user,
        loading,
        login: async (email, password) => {
          const { user } = await api.login(email, password);
          setUser(user);
          return user;
        },
        register: async (input) => {
          const { user } = await api.register(input);
          setUser(user);
          return user;
        },
        logout: () => { api.logout(); setUser(null); },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
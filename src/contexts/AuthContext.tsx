import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { apiClient } from "@/lib/api-client";

export type UserRole = 'user' | 'lawyer' | 'judge' | 'admin';

interface User {
  id: string;
  email: string;
  role: UserRole;
}

interface Profile {
  id?: string;
  user_id: string;
  display_name?: string;
  avatar_url?: string;
  designation?: string;
  role: UserRole;
  created_at?: string;
  updated_at?: string;
}

interface AuthContextType {
  session: { user: User } | null;
  user: User | null;
  profile: Profile | null;
  role: UserRole;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string, role?: UserRole) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  profile: null,
  role: 'user',
  loading: true,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setProfile(parsedUser);
    }
    
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    const data = await apiClient.login(email, password);
    setUser(data.user);
    setProfile(data.user);
    localStorage.setItem('userData', JSON.stringify(data.user));
  };

  const signUp = async (email: string, password: string, displayName: string, role: UserRole = 'user') => {
    const data = await apiClient.signup(email, password, displayName, role);
    setUser(data.user);
    setProfile(data.user);
    localStorage.setItem('userData', JSON.stringify(data.user));
  };

  const signOut = async () => {
    await apiClient.logout();
    setUser(null);
    setProfile(null);
    localStorage.removeItem('userData');
  };

  const session = user ? { user } : null;

  return (
    <AuthContext.Provider value={{ 
      session, 
      user, 
      profile,
      role: profile?.role || 'user',
      loading, 
      signIn,
      signUp,
      signOut 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

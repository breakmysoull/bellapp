import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { auth } from '../config/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🔥 AuthProvider: Iniciando');
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('🔥 AuthState:', user ? `✅ ${user.email}` : '❌ Deslogado');
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      console.log('🔥 SignIn:', email);
      const result = await signInWithEmailAndPassword(auth, email, password);
      console.log('🔥 SignIn: ✅ Sucesso');
    } catch (error: any) {
      console.error('🔥 SignIn: ❌', error.code);
      throw new Error(error.message);
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      console.log('🔥 SignUp:', email);
      const result = await createUserWithEmailAndPassword(auth, email, password);
      console.log('🔥 SignUp: ✅ Sucesso');
    } catch (error: any) {
      console.error('🔥 SignUp: ❌', error.code);
      throw new Error(error.message);
    }
  };

  const logout = async () => {
    try {
      console.log('🔥 Logout: Iniciando');
      await signOut(auth);
      console.log('🔥 Logout: ✅ Sucesso');
    } catch (error: any) {
      console.error('🔥 Logout: ❌', error.code);
      throw new Error(error.message);
    }
  };

  const value = {
    user,
    loading,
    signIn,
    signUp,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 
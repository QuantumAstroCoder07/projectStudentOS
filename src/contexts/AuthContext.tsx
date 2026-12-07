import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  signUp: (email: string, password: string, username: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: string | null }>;
  deleteAccount: () => Promise<{ error: string | null }>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) {
      console.error('Profile fetch error:', error);
      return;
    }
    setProfile(data as Profile | null);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchProfile(session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === 'SIGNED_OUT' || !session) {
        setProfile(null);
        setLoading(false);
      } else if (session?.user) {
        (async () => {
          await fetchProfile(session.user.id);
          setLoading(false);
        })();
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, username: string) => {
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_.]/g, '');
    if (cleanUsername.length < 3) {
      return { error: 'Username must be at least 3 characters (letters, numbers, _, .)' };
    }

    // Check username availability before signing up
    const { data: existing } = await supabase
      .from('profiles')
      .select('user_id')
      .ilike('username', cleanUsername)
      .maybeSingle();
    if (existing) {
      return { error: 'That username is already taken. Try another one.' };
    }

    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };
    if (data.user) {
      const { error: profileError } = await supabase.from('profiles').insert({
        user_id: data.user.id,
        username: cleanUsername,
      });
      if (profileError) return { error: profileError.message };
    }
    return { error: null };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (!error) return { error: null };
    if (error.message.toLowerCase().includes('invalid login credentials')) {
      return { error: 'Email or password is incorrect. If you forgot your password, use the reset link below.' };
    }
    return { error: error.message };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (session?.user) await fetchProfile(session.user.id);
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!session?.user) return { error: 'You are signed out. Please log in again.' };
    // Never allow is_admin to be set via updateProfile
    const safeUpdates = { ...updates };
    delete safeUpdates.is_admin;
    const { error } = await supabase
      .from('profiles')
      .update(safeUpdates)
      .eq('user_id', session.user.id);
    if (error) {
      console.error('Update profile error:', error);
      return { error: 'Could not save your profile. Please try again.' };
    }
    setProfile((prev) => (prev ? { ...prev, ...safeUpdates } as Profile : prev));
    return { error: null };
  };

  const deleteAccount = async () => {
    if (!session?.user) return { error: 'Not signed in' };
    const { error } = await supabase.rpc('delete_user_account', {
      p_user_id: session.user.id,
    });
    if (error) return { error: error.message };
    setProfile(null);
    setSession(null);
    return { error: null };
  };

  const isAdmin = profile?.is_admin === true;

  return (
    <AuthContext.Provider
      value={{ session, profile, loading, isAdmin, signUp, signIn, signOut, refreshProfile, updateProfile, deleteAccount }}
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

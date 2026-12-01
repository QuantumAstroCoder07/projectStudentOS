import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, Bell, Trash2, UserX, Settings as SettingsIcon, Clock, Shield, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Card, CardHeader } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useStudentData } from '@/hooks/useStudentData';

export function SettingsPage() {
  const { profile, updateProfile, signOut, deleteAccount, isAdmin } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const data = useStudentData();
  const [showClearChat, setShowClearChat] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [dailyTarget, setDailyTarget] = useState(profile?.daily_study_target_minutes ?? 180);

  const handleClearChat = async () => {
    if (!profile) return;
    await supabase.from('ai_conversations').delete().eq('user_id', profile.user_id);
    setShowClearChat(false);
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setDeleteError(null);
    const { error } = await deleteAccount();
    if (error) {
      setDeleteError(error);
      setDeleting(false);
      return;
    }
    setShowDeleteAccount(false);
    setDeleting(false);
    setDeleteConfirm('');
    navigate('/signup');
  };

  const handleSaveTarget = async () => {
    await updateProfile({ daily_study_target_minutes: dailyTarget });
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold heading-display flex items-center gap-2">
          <SettingsIcon size={24} /> Settings
        </h1>
        <p className="text-ink-400 mt-1">Manage your preferences and account.</p>
      </div>

      {isAdmin && (
        <Card className="border-accent-500/30 bg-accent-500/5">
          <div className="flex items-center gap-3 p-4">
            <div className="w-10 h-10 rounded-xl bg-accent-500/20 text-accent-400 flex items-center justify-center shrink-0">
              <Shield size={20} />
            </div>
            <div>
              <p className="text-sm font-medium text-accent-400">Admin Account</p>
              <p className="text-xs text-ink-400 mt-0.5">You have admin privileges on Student OS.</p>
            </div>
          </div>
        </Card>
      )}

      {/* Theme */}
      <Card>
        <CardHeader title="Appearance" icon={<Moon size={16} />} />
        <div className="space-y-3">
          <div>
            <p className="text-sm text-ink-300 mb-2">Theme</p>
            <div className="flex gap-2">
              <button
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors ${theme === 'dark' ? 'border-accent-500 bg-accent-500/10 text-accent-400' : 'border-ink-700 text-ink-400 hover:border-ink-600'}`}
              >
                <Moon size={16} /> Dark
              </button>
              <button
                onClick={() => setTheme('light')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors ${theme === 'light' ? 'border-accent-500 bg-accent-500/10 text-accent-400' : 'border-ink-700 text-ink-400 hover:border-ink-600'}`}
              >
                <Sun size={16} /> Light
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Study preferences */}
      <Card>
        <CardHeader title="Study Preferences" icon={<Clock size={16} />} />
        <div className="space-y-4">
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Daily Study Target (minutes)</label>
            <div className="flex gap-2">
              <input
                type="number"
                className="input flex-1"
                value={dailyTarget}
                onChange={(e) => setDailyTarget(parseInt(e.target.value) || 0)}
              />
              <Button onClick={handleSaveTarget}>Save</Button>
            </div>
          </div>
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Preferred Study Time</label>
            <select
              className="input w-full"
              value={profile?.preferred_study_time || ''}
              onChange={(e) => updateProfile({ preferred_study_time: e.target.value })}
            >
              {['Morning', 'Afternoon', 'Evening', 'Night'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
      </Card>

      {/* Data management */}
      <Card>
        <CardHeader title="Data Management" icon={<Bell size={16} />} />
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-ink-800/30">
            <div>
              <p className="text-sm font-medium text-ink-100">Clear AI Chat History</p>
              <p className="text-xs text-ink-400 mt-0.5">Delete all conversations with your AI mentor</p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setShowClearChat(true)}>
              <Trash2 size={14} /> Clear
            </Button>
          </div>
        </div>
      </Card>

      {/* Account */}
      <Card>
        <CardHeader title="Account" icon={<UserX size={16} />} />
        <div className="space-y-3">
          <button onClick={() => signOut()} className="w-full flex items-center justify-between p-3 rounded-xl bg-ink-800/30 hover:bg-ink-800/50 transition-colors">
            <div className="text-left">
              <p className="text-sm font-medium text-ink-100">Sign Out</p>
              <p className="text-xs text-ink-400 mt-0.5">Sign out of your account</p>
            </div>
          </button>
          <button onClick={() => setShowDeleteAccount(true)} className="w-full flex items-center justify-between p-3 rounded-xl bg-error/10 hover:bg-error/15 transition-colors">
            <div className="text-left">
              <p className="text-sm font-medium text-error">Delete Account</p>
              <p className="text-xs text-ink-400 mt-0.5">Permanently delete your account and all data. You can re-register with the same email.</p>
            </div>
            <UserX size={16} className="text-error" />
          </button>
        </div>
      </Card>

      <Modal open={showClearChat} onClose={() => setShowClearChat(false)} title="Clear Chat History" size="sm">
        <p className="text-ink-300 text-sm mb-4">Are you sure you want to delete all your AI mentor conversations? This cannot be undone.</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setShowClearChat(false)}>Cancel</Button>
          <Button variant="danger" className="flex-1" onClick={handleClearChat}>Delete</Button>
        </div>
      </Modal>

      <Modal open={showDeleteAccount} onClose={() => { setShowDeleteAccount(false); setDeleteError(null); setDeleteConfirm(''); }} title="Delete Account" size="sm">
        <div className="space-y-4">
          <div className="flex items-start gap-2 p-3 rounded-lg bg-error/10 text-error text-sm">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>This will permanently delete your account, all academic data, and free your email for re-registration. This cannot be undone.</span>
          </div>
          {deleteError && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-error/10 text-error text-sm">
              <AlertCircle size={16} />
              {deleteError}
            </div>
          )}
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">
              Type <span className="text-error font-medium">DELETE</span> to confirm
            </label>
            <input
              className="input w-full"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE"
            />
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => { setShowDeleteAccount(false); setDeleteConfirm(''); setDeleteError(null); }}>Cancel</Button>
            <Button variant="danger" className="flex-1" disabled={deleteConfirm !== 'DELETE' || deleting} onClick={handleDeleteAccount}>
              {deleting ? 'Deleting...' : 'Delete Forever'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

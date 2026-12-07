import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, Moon, Sun, Command, Languages } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';
import { getInitials, formatTimeAgo } from '@/lib/utils';
import type { Notification } from '@/lib/types';

export function TopBar({ onMenuClick, onOpenSearch }: { onMenuClick: () => void; onOpenSearch: () => void }) {
  const { profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotif, setShowNotif] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from('notifications')
      .select('*')
      .eq('user_id', profile.user_id)
      .order('created_at', { ascending: false })
      .limit(10)
      .then(({ data }) => setNotifications((data as Notification[]) ?? []));
  }, [profile]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAllRead = async () => {
    if (!profile) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', profile.user_id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  return (
    <header className="sticky top-0 z-30 glass border-b border-ink-700/40 px-4 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="btn-ghost p-2 lg:hidden">
          <Menu size={20} />
        </button>
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-ink-800/50 text-ink-400 hover:text-ink-200 hover:bg-ink-800 transition-colors text-sm min-w-[200px] lg:min-w-[300px]"
        >
          <Search size={16} />
          <span>{t('searchStudentOS')}</span>
          <kbd className="ml-auto hidden lg:flex items-center gap-0.5 text-xs text-ink-500 bg-ink-700/50 px-1.5 py-0.5 rounded">
            <Command size={10} />K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={toggleTheme} className="btn-ghost p-2">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
          className="btn-ghost px-2 gap-1 text-xs font-semibold"
          title={lang === 'en' ? 'বাংলায় যান' : 'Switch to English'}
        >
          <Languages size={18} />
          {lang === 'en' ? 'BN' : 'EN'}
        </button>

        <div className="relative">
          <button onClick={() => setShowNotif((s) => !s)} className="btn-ghost p-2 relative">
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-accent-500 rounded-full" />
            )}
          </button>
          {showNotif && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowNotif(false)} />
              <div className="absolute right-0 top-full mt-2 w-80 card p-0 z-50 animate-scale-in overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-ink-700/40">
                  <h3 className="font-semibold text-sm text-ink-100">Notifications</h3>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-xs text-accent-400 hover:text-accent-300">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-ink-400 text-sm text-center py-8">No notifications yet</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 border-b border-ink-700/30 hover:bg-ink-800/50 cursor-pointer ${
                          !n.is_read ? 'bg-accent-500/5' : ''
                        }`}
                      >
                        <p className="text-sm font-medium text-ink-100">{n.title}</p>
                        <p className="text-xs text-ink-400 mt-0.5">{n.message}</p>
                        <p className="text-xs text-ink-500 mt-1">{formatTimeAgo(n.created_at)}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setShowMenu((s) => !s)}
            className="flex items-center gap-2 p-1 pr-3 rounded-xl hover:bg-ink-800/50 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-accent-500/20 text-accent-400 flex items-center justify-center text-sm font-semibold">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-full h-full rounded-lg object-cover" />
              ) : (
                getInitials(profile?.full_name || 'U')
              )}
            </div>
            <span className="text-sm font-medium text-ink-200 hidden lg:block">
              {profile?.full_name || 'User'}
            </span>
            {profile?.username && (
              <span className="text-xs text-accent-400 hidden lg:block">@{profile.username}</span>
            )}
          </button>
          {showMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-full mt-2 w-48 card p-2 z-50 animate-scale-in">
                <button
                  onClick={() => { setShowMenu(false); navigate('/app/profile'); }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-ink-200 hover:bg-ink-800/50"
                >
                  My Profile
                </button>
                <button
                  onClick={() => { setShowMenu(false); navigate('/app/settings'); }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-ink-200 hover:bg-ink-800/50"
                >
                  Settings
                </button>
                <button
                  onClick={() => { setShowMenu(false); signOut(); }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-error hover:bg-error/10"
                >
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

import { Award, Lock, Check } from 'lucide-react';
import { useStudentData } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { PageLoader } from '@/components/ui/Feedback';

export function AchievementsPage() {
  const data = useStudentData();

  if (data.loading) return <PageLoader />;

  const unlockedIds = new Set(data.userAchievements.map((ua) => ua.achievement_id));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Award className="text-warning" /> Achievements
        </h1>
        <p className="text-ink-400 mt-1">Unlock badges as you progress through your academic journey.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader title="Unlocked" />
          <p className="text-3xl font-bold text-warning">{data.userAchievements.length}</p>
        </Card>
        <Card>
          <CardHeader title="Total" />
          <p className="text-3xl font-bold">{data.achievements.length}</p>
        </Card>
        <Card>
          <CardHeader title="Progress" />
          <p className="text-3xl font-bold">{Math.round((data.userAchievements.length / Math.max(1, data.achievements.length)) * 100)}%</p>
        </Card>
      </div>

      {/* Achievement grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.achievements.map((ach) => {
          const unlocked = unlockedIds.has(ach.id);
          return (
            <Card key={ach.id} className={unlocked ? 'border-warning/30' : ''}>
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${unlocked ? 'bg-warning/15 text-warning' : 'bg-ink-800/50 text-ink-600'}`}>
                  {unlocked ? <Award size={24} /> : <Lock size={20} />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className={`font-semibold text-sm ${unlocked ? 'text-ink-100' : 'text-ink-500'}`}>{ach.name}</h3>
                    {unlocked && <Check size={14} className="text-success" />}
                  </div>
                  <p className={`text-xs mt-1 ${unlocked ? 'text-ink-400' : 'text-ink-600'}`}>{ach.description}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

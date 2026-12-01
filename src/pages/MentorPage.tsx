import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, Lightbulb } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useStudentData, getOverallCompletion, getSubjectCompletion, getChapterCompletion, getStreak, getExamAverage, getTodayStudyMinutes } from '@/hooks/useStudentData';
import { getNextAction } from '@/lib/stages';
import { Card } from '@/components/ui/Card';
import { PageLoader } from '@/components/ui/Feedback';
import type { AiConversation } from '@/lib/types';

export function MentorPage() {
  const { profile } = useAuth();
  const data = useStudentData();
  const [conversations, setConversations] = useState<AiConversation[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (profile) {
      supabase.from('ai_conversations').select('*').eq('user_id', profile.user_id).order('created_at', { ascending: true }).then(({ data: conv }) => {
        setConversations((conv as AiConversation[]) ?? []);
      });
    }
  }, [profile]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations]);

  if (data.loading) return <PageLoader />;

  const generateResponse = (question: string): string => {
    const q = question.toLowerCase();
    const overall = getOverallCompletion(data.subjects, data.chapters, data.studentChapters);
    const streak = getStreak(data.dailyLogs, data.studySessions);
    const examAvg = getExamAverage(data.exams);
    const todayMin = getTodayStudyMinutes(data.studySessions);
    const target = profile?.daily_study_target_minutes ?? 180;

    // Find weakest chapters
    const weakChapters = data.studentChapters
      .map((sc) => {
        const ch = data.chapters.find((c) => c.id === sc.chapter_id);
        const subj = data.subjects.find((s) => s.id === ch?.subject_id);
        return { ch, subj, completion: getChapterCompletion(sc.chapter_id, data.chapters, data.studentChapters) };
      })
      .filter((x) => x.ch && x.completion < 50)
      .sort((a, b) => a.completion - b.completion)
      .slice(0, 3);

    if (q.includes('study today') || q.includes('study tonight') || q.includes('what should i study')) {
      if (weakChapters.length === 0) {
        return `You're doing great! Your overall syllabus completion is ${overall}%. I recommend reviewing previously completed chapters for revision, or moving ahead to new chapters. Your current streak is ${streak} days — keep it going!`;
      }
      const top = weakChapters[0];
      const sc = data.studentChapters.find((s) => s.chapter_id === top.ch!.id);
      const nextStep = getNextAction(sc?.stages ?? null);
      let plan = `Based on your current progress, **${top.subj!.name}** has the highest priority. `;
      plan += `${top.ch!.name} is only ${top.completion}% complete${nextStep ? ` — your next step is "${nextStep}"` : ''}.\n\n`;
      plan += `**Recommended:** Open the chapter and complete the next learning step. `;
      plan += `\n*Why?* Your ${top.subj!.name} completion is below your target and this is a high-weight chapter.`;
      return plan;
    }

    if (q.includes('falling behind') || q.includes('behind') || q.includes('behind?')) {
      let resp = `Here's your current status:\n`;
      resp += `- Overall syllabus: ${overall}%\n`;
      resp += `- Today's study: ${todayMin} min / ${target} min target\n`;
      resp += `- Current streak: ${streak} days\n`;
      if (examAvg !== null) resp += `- Exam average: ${examAvg}%\n`;
      if (todayMin < target) {
        resp += `\nYou're ${target - todayMin} minutes short of today's target. `;
      }
      if (weakChapters.length > 0) {
        resp += `\n\nYour weakest areas:\n`;
        weakChapters.forEach((w, i) => {
          resp += `${i + 1}. ${w.subj!.name} — ${w.ch!.name} (${w.completion}%)\n`;
        });
        resp += `\nFocus on these first. Even 30 minutes per weak chapter daily will make a big difference.`;
      }
      return resp;
    }

    if (q.includes('perform') || q.includes('how am i doing') || q.includes('progress')) {
      let resp = `Here's your academic snapshot:\n\n`;
      resp += `**Syllabus Completion:** ${overall}%\n`;
      if (examAvg !== null) resp += `**Exam Average:** ${examAvg}%\n`;
      resp += `**Study Streak:** ${streak} days\n\n`;
      resp += `**Subject breakdown:**\n`;
      data.subjects.forEach((s) => {
        const c = getSubjectCompletion(s.id, data.chapters, data.studentChapters);
        resp += `- ${s.name}: ${c}%\n`;
      });
      return resp;
    }

    if (q.includes('revise') || q.includes('revision')) {
      const completed = data.studentChapters.filter((sc) => {
        const c = getChapterCompletion(sc.chapter_id, data.chapters, data.studentChapters);
        return c === 100;
      });
      if (completed.length === 0) return "You haven't completed any chapters yet. Focus on completing your current chapters first, then we can plan revision.";
      let resp = `You have ${completed.length} completed chapters. Here are the ones that might need revision (studied long ago):\n\n`;
      completed
        .map((sc) => {
          const ch = data.chapters.find((c) => c.id === sc.chapter_id);
          const subj = data.subjects.find((s) => s.id === ch?.subject_id);
          const days = sc.last_studied_at ? Math.floor((Date.now() - new Date(sc.last_studied_at).getTime()) / (1000 * 60 * 60 * 24)) : 999;
          return { ch, subj, days };
        })
        .sort((a, b) => b.days - a.days)
        .slice(0, 3)
        .forEach((r, i) => {
          resp += `${i + 1}. ${r.subj!.name} — ${r.ch!.name} (last studied ${r.days === 999 ? 'never' : `${r.days} days ago`})\n`;
        });
      return resp;
    }

    if (q.includes('prioriti') || q.includes('before exam') || q.includes('focus')) {
      let resp = `Here's what I recommend you prioritize:\n\n`;
      if (weakChapters.length > 0) {
        resp += `**High Priority (weak chapters):**\n`;
        weakChapters.forEach((w, i) => {
          resp += `${i + 1}. ${w.subj!.name} — ${w.ch!.name} (${w.completion}% complete)\n`;
        });
      }
      resp += `\n**Medium Priority:**\n- Chapters in progress that are 50-80% complete\n- Upcoming exam subjects\n\n`;
      resp += `*Why?* Your weakest chapters have the most room for improvement and will give you the biggest score gains.`;
      return resp;
    }

    // Default response
    let resp = `I'm your AI Academic Mentor. I can help you with:\n\n`;
    resp += `- "What should I study today?"\n`;
    resp += `- "Why am I falling behind?"\n`;
    resp += `- "How am I performing?"\n`;
    resp += `- "What should I revise?"\n`;
    resp += `- "What should I prioritize before my exam?"\n\n`;
    resp += `Your current stats: ${overall}% syllabus complete, ${streak}-day streak, ${todayMin} min studied today.`;
    return resp;
  };

  const handleSend = async () => {
    if (!input.trim() || !profile || loading) return;
    const userMsg = input.trim();
    setInput('');
    setLoading(true);

    // Save user message
    const { data: saved } = await supabase.from('ai_conversations').insert({
      user_id: profile.user_id,
      role: 'user',
      content: userMsg,
    }).select().single();

    if (saved) {
      setConversations((prev) => [...prev, saved as AiConversation]);
    }

    // Generate response
    const response = generateResponse(userMsg);

    const { data: aiSaved } = await supabase.from('ai_conversations').insert({
      user_id: profile.user_id,
      role: 'assistant',
      content: response,
      context: `overall:${getOverallCompletion(data.subjects, data.chapters, data.studentChapters)}%`,
    }).select().single();

    if (aiSaved) {
      setConversations((prev) => [...prev, aiSaved as AiConversation]);
    }
    setLoading(false);
  };

  const suggestedQuestions = [
    'What should I study today?',
    'Why am I falling behind?',
    'How am I performing?',
    'What should I revise?',
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold heading-display flex items-center gap-2">
          <Bot className="text-accent-400" /> AI Academic Mentor
        </h1>
        <p className="text-ink-400 mt-1">Personalized guidance based on your academic data. Every recommendation comes with an explanation.</p>
      </div>

      {/* Chat area */}
      <Card className="p-0 overflow-hidden">
        <div className="h-[500px] flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {conversations.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-accent-500/15 text-accent-400 flex items-center justify-center mx-auto mb-4">
                  <Sparkles size={28} />
                </div>
                <h3 className="font-semibold text-ink-100 mb-1">Ask me anything about your studies</h3>
                <p className="text-ink-400 text-sm mb-6">I analyze your data to give personalized recommendations.</p>
                <div className="flex flex-wrap gap-2 justify-center max-w-lg mx-auto">
                  {suggestedQuestions.map((q) => (
                    <button key={q} onClick={() => setInput(q)} className="btn-secondary text-xs">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {conversations.map((msg) => (
              <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-ink-700 text-ink-300' : 'bg-accent-500/15 text-accent-400'}`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-accent-500 text-white' : 'bg-ink-800/50 text-ink-100'}`}>
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent-500/15 text-accent-400 flex items-center justify-center shrink-0">
                  <Bot size={16} />
                </div>
                <div className="bg-ink-800/50 rounded-2xl px-4 py-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-ink-500 animate-pulse-soft" />
                    <div className="w-2 h-2 rounded-full bg-ink-500 animate-pulse-soft" style={{ animationDelay: '0.2s' }} />
                    <div className="w-2 h-2 rounded-full bg-ink-500 animate-pulse-soft" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-ink-700/40 p-4 flex gap-2">
            <input
              className="input flex-1"
              placeholder="Ask your AI mentor..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              disabled={loading}
            />
            <button onClick={handleSend} disabled={loading || !input.trim()} className="btn-primary">
              <Send size={18} />
            </button>
          </div>
        </div>
      </Card>

      {/* Insight card */}
      <Card className="bg-gradient-to-br from-accent-500/10 to-transparent border-accent-500/20">
        <div className="flex items-start gap-3">
          <Lightbulb className="text-accent-400 shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-semibold text-ink-100 mb-1">This Week's Insight</h3>
            <p className="text-sm text-ink-300">
              {(() => {
                const overall = getOverallCompletion(data.subjects, data.chapters, data.studentChapters);
                const todayMin = getTodayStudyMinutes(data.studySessions);
                const target = profile?.daily_study_target_minutes ?? 180;
                if (todayMin < target * 0.5) {
                  return `You've studied ${todayMin} minutes today, which is below your ${target}-minute target. Consider a focused study session on your weakest chapter.`;
                }
                return `Your syllabus is ${overall}% complete. Keep the momentum going — your consistency is what drives long-term improvement.`;
              })()}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

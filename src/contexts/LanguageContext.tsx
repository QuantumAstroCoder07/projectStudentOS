import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'bn';

const dict = {
  // Common
  home: { en: 'Home', bn: 'হোম' },
  dashboard: { en: 'Dashboard', bn: 'ড্যাশবোর্ড' },
  myProfile: { en: 'My Profile', bn: 'আমার প্রোফাইল' },
  myRoadmap: { en: 'My Roadmap', bn: 'আমার রোডম্যাপ' },
  mySyllabus: { en: 'My Syllabus', bn: 'আমার সিলেবাস' },
  subjects: { en: 'Subjects', bn: 'বিষয়' },
  dailyLog: { en: 'Daily Log', bn: 'দৈনিক ডায়েরি' },
  studyTimer: { en: 'Study Timer', bn: 'স্টাডি টাইমার' },
  exams: { en: 'Exams', bn: 'পরীক্ষা' },
  performance: { en: 'Performance', bn: 'পারফরম্যান্স' },
  emergencyAttention: { en: 'Emergency Attention', bn: 'জরুরি মনোযোগ' },
  goals: { en: 'Goals', bn: 'লক্ষ্য' },
  analytics: { en: 'Analytics', bn: 'অ্যানালিটিক্স' },
  resources: { en: 'Resources', bn: 'রিসোর্স' },
  community: { en: 'Community', bn: 'কমিউনিটি' },
  achievements: { en: 'Achievements', bn: 'অ্যাচিভমেন্ট' },
  aiMentor: { en: 'AI Mentor', bn: 'এআই মেন্টর' },
  settings: { en: 'Settings', bn: 'সেটিংস' },
  language: { en: 'Language', bn: 'ভাষা' },
  english: { en: 'English', bn: 'English' },
  bangla: { en: 'Bangla', bn: 'বাংলা' },
  plan: { en: 'Plan', bn: 'প্ল্যান' },
  study: { en: 'Study', bn: 'স্টাডি' },
  profile: { en: 'Profile', bn: 'প্রোফাইল' },
  lightMode: { en: 'Light Mode', bn: 'লাইট মোড' },
  darkMode: { en: 'Dark Mode', bn: 'ডার্ক মোড' },

  // Auth
  welcomeBack: { en: 'Welcome back', bn: 'স্বাগতম' },
  logIn: { en: 'Log In', bn: 'লগ ইন' },
  signUp: { en: 'Sign Up', bn: 'সাইন আপ' },
  logOut: { en: 'Sign Out', bn: 'সাইন আউট' },
  email: { en: 'Email', bn: 'ইমেইল' },
  password: { en: 'Password', bn: 'পাসওয়ার্ড' },
  username: { en: 'Username', bn: 'ইউজারনেম' },

  // Community
  feed: { en: 'Feed', bn: 'ফিড' },
  discoverPeople: { en: 'Discover People', bn: 'মানুষ খুঁজুন' },
  friends: { en: 'Friends', bn: 'বন্ধুরা' },
  friendRequests: { en: 'Friend Requests', bn: 'বন্ধুত্বের অনুরোধ' },
  addFriend: { en: 'Add Friend', bn: 'বন্ধু করুন' },
  requestSent: { en: 'Request Sent', bn: 'অনুরোধ পাঠানো হয়েছে' },
  accept: { en: 'Accept', bn: 'গ্রহণ' },
  decline: { en: 'Decline', bn: 'বাতিল' },
  newPost: { en: 'New Post', bn: 'নতুন পোস্ট' },
  searchStudentOS: { en: 'Search Student OS...', bn: 'Student OS খুঁজুন...' },
  myFriends: { en: 'My Friends', bn: 'আমার বন্ধুরা' },
  noFriendsYet: { en: 'No friends yet', bn: 'এখনও কোনো বন্ধু নেই' },

  // Dashboard
  recommendedNext: { en: 'Recommended next', bn: 'পরবর্তী প্রস্তাব' },
  todaysPriorities: { en: "Today's priorities", bn: 'আজকের প্রায়োরিটি' },
  thisWeek: { en: 'This week', bn: 'এই সপ্তাহ' },
  upcomingExams: { en: 'Upcoming exams', bn: 'আসন্ন পরীক্ষা' },
  dueForRevision: { en: 'Due for revision', bn: 'রিভিশনের সময়' },
  needsAttention: { en: 'Needs attention', bn: 'মনোযোগ দরকার' },
} as const;

export type TKey = keyof typeof dict;

type LanguageContextValue = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const STORAGE_KEY = 'sos-language';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'bn' ? 'bn' : 'en';
  });

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key: TKey) => dict[key]?.[lang] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

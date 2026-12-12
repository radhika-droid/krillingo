import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Flame, Headphones, Sparkles, Trophy, Volume2 } from 'lucide-react';
import { PublicHeader } from '../components/layout/PublicHeader';
import { KrikoMascot } from '../components/mascot/KrikoMascot';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { COURSES } from '../data/curriculum';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
              <Badge tone="green" className="mb-4">
                <Sparkles className="h-3.5 w-3.5" />
                Free, interactive micro-lessons
              </Badge>
              <h1 className="font-display text-4xl font-black tracking-tight text-slate-900 sm:text-5xl leading-[1.12]">
                The joyful, bite-sized way to{' '}
                <span className="text-[#58CC02]">actually speak</span> a new language.
              </h1>
              <p className="mt-5 max-w-xl text-base sm:text-lg text-slate-600 leading-relaxed">
                Build a daily habit with Kriko. Practice real phrases through 6 interactive
                challenge formats, instant grammar tips, audio pronunciation, and friendly leagues.
              </p>

              <div className="mt-8 flex w-full max-w-lg flex-col gap-3 sm:flex-row">
                <Link to="/register" className="sm:flex-1">
                  <Button size="lg" fullWidth>
                    Get Started Free
                  </Button>
                </Link>
                <Link to="/login" className="sm:flex-1">
                  <Button variant="outline" size="lg" fullWidth>
                    I Have an Account
                  </Button>
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-bold text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#58CC02]" />4 Beginner Courses
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-[#FF9600]" />
                  Timezone-Aware Streaks
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-[#FFC800]" />
                  Weekly Leagues
                </span>
              </div>
            </div>

            {/* Interactive Product Preview Card */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 rounded-[36px] bg-gradient-to-br from-[#E8F9D9] via-[#E6F7FF] to-amber-50 blur-xl opacity-80" />
              <Card elevated padding="lg" className="relative rounded-3xl">
                <div className="flex items-center gap-4 mb-5">
                  <div className="animate-krill-float shrink-0">
                    <KrikoMascot mood="cheering" size={84} />
                  </div>
                  <div className="rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
                    “¡Hola! Ready for a 3-minute Spanish win today?”
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-[#84D8FF] bg-[#E6F7FF]/50 p-4">
                  <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-[#1188C4] mb-2">
                    <span>Sample Challenge</span>
                    <span className="inline-flex items-center gap-1">
                      <Volume2 className="h-3.5 w-3.5" /> Audio Ready
                    </span>
                  </div>
                  <p className="font-display text-lg font-extrabold text-slate-900">
                    How do you say “Good morning”?
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border-2 border-[#58CC02] bg-[#E8F9D9] px-3 py-2 text-sm font-bold text-[#2E7D00]">
                      ✓ Buenos días
                    </div>
                    <div className="rounded-xl border-2 border-[#E5E7EB] bg-white px-3 py-2 text-sm font-semibold text-slate-600">
                      Buenas noches
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Unit 1 · Greetings & First Words</span>
                  <span className="text-[#58CC02] font-extrabold">+15 XP</span>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Supported Languages Ribbon */}
        <section className="border-y-2 border-[#E5E7EB] bg-[#F7F9FB] py-8">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-display text-sm font-extrabold uppercase tracking-wider text-slate-500">
                Available Courses
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {COURSES.map((course) => (
                  <Link
                    key={course.id}
                    to="/courses"
                    className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#E5E7EB] bg-white px-4 py-2 text-sm font-bold text-slate-800 shadow-[0_2px_0_#E5E7EB] hover:border-[#1CB0F6] transition-colors"
                  >
                    <span className="text-lg">{course.flagEmoji}</span>
                    <span>{course.languageName}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Value Pillars */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl font-black text-slate-900">
              Built for momentum, not memorization burnout
            </h2>
            <p className="mt-3 text-slate-600">
              Every lesson combines active sentence construction, audio recognition, and bite-sized
              explanations so concepts stick.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card elevated>
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F9D9] text-[#58CC02]">
                <Headphones className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-extrabold text-slate-900">
                6 Interactive Formats
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Practice multiple choice, word-bank builders, fill-in-the-blank, matching pairs,
                spoken listening, and typed translation.
              </p>
            </Card>

            <Card elevated>
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-[#FF9600]">
                <Flame className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-extrabold text-slate-900">
                Streaks & Daily Quests
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Stay accountable with timezone-aware streaks, Streak Freezes from the Gem Shop, and
                daily XP milestones.
              </p>
            </Card>

            <Card elevated>
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F7FF] text-[#1CB0F6]">
                <Trophy className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-extrabold text-slate-900">
                Leagues & Badges
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Earn accuracy bonuses, climb from Bronze to Diamond League, and unlock milestone
                achievements on your profile.
              </p>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-[#E5E7EB] bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-sm text-slate-500">
          <p className="font-semibold">Krillingo · Original Gamified Language Learning Studio</p>
          <div className="flex items-center gap-6 font-bold">
            <Link to="/courses" className="hover:text-slate-800">
              Courses
            </Link>
            <Link to="/login" className="hover:text-slate-800">
              Log In
            </Link>
            <Link to="/register" className="hover:text-slate-800">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

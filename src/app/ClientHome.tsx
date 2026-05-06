'use client';
import Navbar from '@/components/Navbar';
import BuyMeCoffee from '@/components/BuyMeCoffee';
import Link from 'next/link';
import { Navigation, Zap, CheckCircle2, ShieldCheck, PiggyBank, Activity } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { translations } from '@/lib/i18n';
import { useEffect, useState } from 'react';

export default function ClientHome() {
  const language = useAppStore(s => s.language);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const t = mounted ? translations[language].home : translations.en.home;

  const features = [
    { icon: Navigation, title: t.feat1Title, description: t.feat1Desc },
    { icon: Zap, title: t.feat2Title, description: t.feat2Desc },
    { icon: CheckCircle2, title: t.feat3Title, description: t.feat3Desc },
    { icon: ShieldCheck, title: t.feat4Title, description: t.feat4Desc },
    { icon: PiggyBank, title: t.feat5Title, description: t.feat5Desc },
    { icon: Activity, title: t.feat6Title, description: t.feat6Desc },
  ];

  const stats = [
    { value: '100%', label: t.statsBrowser },
    { value: mounted && language === 'vi' ? 'Miễn phí' : 'Free', label: t.statsFree },
    { value: '∞', label: t.statsDownloads },
    { value: '0', label: t.statsAccounts },
  ];

  if (!mounted) return null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white text-slate-900">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-emerald-50 py-24 px-4 text-center">
          <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(circle at 1px 1px, #059669 1px, transparent 0)', backgroundSize: '40px 40px'}} />
          <div className="relative max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-sm font-bold px-4 py-1.5 rounded-full mb-8 shadow-sm border border-emerald-200">
              {t.pill}
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8 leading-[1.1] whitespace-pre-line text-slate-900">
              {t.title1}<span className="text-emerald-600 underline decoration-emerald-200 decoration-8 underline-offset-4">{t.titleFree}</span>{t.title2}
            </h1>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
              {t.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/app"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-lg px-10 py-5 rounded-2xl shadow-[0_20px_50px_rgba(5,150,105,0.2)] hover:shadow-[0_20px_50px_rgba(5,150,105,0.3)] transition-all hover:-translate-y-1 active:translate-y-0"
              >
                {t.startBtn}
              </Link>
              <Link
                href="/how-it-works"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-bold text-lg px-10 py-5 rounded-2xl border border-slate-200 shadow-sm transition-all hover:-translate-y-1 active:translate-y-0"
              >
                {mounted ? translations[language].nav?.howItWorks : 'How It Works'}
              </Link>
            </div>
          </div>
        </section>

        {/* Stats bar */}
        <section className="border-y border-slate-100 bg-slate-50/50 backdrop-blur-sm py-12 px-4">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            {stats.map(({ value, label }) => (
              <div key={label} className="group">
                <div className="text-4xl md:text-5xl font-black text-emerald-600 group-hover:scale-110 transition-transform duration-300">{value}</div>
                <div className="text-sm text-slate-400 mt-2 font-bold uppercase tracking-wider">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Features grid */}
        <section className="py-32 px-4 bg-white relative">
          <div className="max-w-6xl mx-auto relative z-10">
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-black mb-6 text-slate-900">{t.featuresTitle}</h2>
              <p className="text-slate-500 text-xl max-w-2xl mx-auto font-medium">
                {t.featuresDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {features.map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex flex-col gap-6 p-8 bg-white rounded-[2rem] border border-slate-100 shadow-[0_10px_40px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-300 group">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 transition-colors duration-300">
                    <Icon className="w-8 h-8 text-emerald-600 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <div>
                    <h3 className="font-black text-xl mb-3 text-slate-900">{title}</h3>
                    <p className="text-slate-500 leading-relaxed font-medium text-base">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Buy Me Coffee */}
        <div className="py-20 bg-slate-50/50">
          <BuyMeCoffee />
        </div>

        {/* CTA */}
        <section className="py-32 px-4 text-center bg-emerald-900 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px'}} />
          <div className="max-w-3xl mx-auto relative z-10">
            <h2 className="text-4xl md:text-6xl font-black mb-8 text-white">{t.ctaTitle}</h2>
            <p className="text-emerald-100/80 text-xl mb-12 font-medium leading-relaxed">{t.ctaDesc}</p>
            <Link href="/app" className="inline-flex items-center justify-center gap-2 bg-white hover:bg-emerald-50 text-emerald-900 font-black text-xl px-12 py-6 rounded-2xl shadow-2xl transition-all hover:-translate-y-1 active:translate-y-0">
              {t.openApp}
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-900 py-12 px-4 text-center text-slate-500 border-t border-slate-800">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-center gap-2 font-bold text-2xl text-white mb-6">
              <span className="text-3xl">🏦</span>
              <span>Banker<span className="text-emerald-500">Run</span></span>
            </div>
            <p className="text-sm font-medium tracking-wide">
              {t.footer}
            </p>
          </div>
        </footer>
      </main>
    </>
  );
}

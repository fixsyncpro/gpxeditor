'use client';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useAppStore } from '@/store/useAppStore';
import { translations } from '@/lib/i18n';
import { useEffect, useState } from 'react';

export default function ClientHowItWorks() {
  const language = useAppStore(s => s.language);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const t = mounted ? translations[language].hiw : translations.en.hiw;

  const steps = [
    {
      number: '01',
      title: t.step1Title,
      description: t.step1Desc,
      tip: t.step1Tip,
      emoji: '🔍',
    },
    {
      number: '02',
      title: t.step2Title,
      description: t.step2Desc,
      tip: t.step2Tip,
      emoji: '✏️',
    },
    {
      number: '03',
      title: t.step3Title,
      description: t.step3Desc,
      tip: t.step3Tip,
      emoji: '🛣️',
    },
    {
      number: '04',
      title: t.step4Title,
      description: t.step4Desc,
      tip: t.step4Tip,
      emoji: '⚙️',
    },
    {
      number: '05',
      title: t.step5Title,
      description: t.step5Desc,
      tip: t.step5Tip,
      emoji: '📅',
    },
    {
      number: '06',
      title: t.step6Title,
      description: t.step6Desc,
      tip: t.step6Tip,
      emoji: '⬇️',
    },
  ];

  const faqs = [
    {
      q: t.faq1q,
      a: t.faq1a,
    },
    {
      q: t.faq2q,
      a: t.faq2a,
    },
    {
      q: t.faq3q,
      a: t.faq3a,
    },
    {
      q: t.faq4q,
      a: t.faq4a,
    },
    {
      q: t.faq5q,
      a: t.faq5a,
    },
    {
      q: t.faq6q,
      a: t.faq6a,
    },
  ];

  if (!mounted) return null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white text-slate-900 font-sans">

        {/* Hero */}
        <section className="bg-gradient-to-br from-emerald-50 via-white to-emerald-50 py-24 px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-sm font-bold px-4 py-1.5 rounded-full mb-8 border border-emerald-200">
              {t.pill}
            </div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tight mb-6 whitespace-pre-line text-slate-900 leading-[1.1]">
              {t.title1}<span className="text-emerald-600 underline decoration-emerald-100 decoration-8 underline-offset-4">{t.title2}</span>
            </h1>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">
              {t.subtitle}
            </p>
          </div>
        </section>

        {/* Steps */}
        <section className="py-24 px-4 relative overflow-hidden">
          <div className="max-w-5xl mx-auto">
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-emerald-100 via-emerald-200 to-transparent hidden md:block" />

              <div className="space-y-16">
                {steps.map((step, idx) => (
                  <div key={step.number} className="relative flex flex-col md:flex-row gap-8 md:gap-12 group">
                    {/* Step circle */}
                    <div className="shrink-0 relative z-10">
                      <div className="w-16 h-16 rounded-2xl bg-emerald-600 text-white flex flex-col items-center justify-center shadow-[0_10px_25px_rgba(5,150,105,0.3)] group-hover:scale-110 transition-transform duration-300">
                        <span className="text-2xl">{step.emoji}</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 pb-4">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-xs font-black text-emerald-600 tracking-[0.2em] uppercase">Bước {step.number}</span>
                      </div>
                      <h2 className="text-3xl font-black mb-4 text-slate-900">{step.title}</h2>
                      <p className="text-slate-500 font-medium leading-relaxed mb-6 text-lg">{step.description}</p>
                      <div className="flex gap-4 bg-slate-50 border border-slate-100 rounded-[1.5rem] px-6 py-4 shadow-sm">
                        <span className="text-emerald-500 text-xl mt-0.5 shrink-0">💡</span>
                        <p className="text-base text-slate-600 font-bold leading-relaxed">{step.tip}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Tech Info */}
        <section className="py-24 px-4 bg-slate-50">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black mb-6 text-slate-900">{t.techTitle}</h2>
              <p className="text-slate-500 text-lg font-medium">{t.techSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { icon: '📍', title: t.tech1Title, desc: t.tech1Desc },
                { icon: '⛰️', title: t.tech2Title, desc: t.tech2Desc },
                { icon: '⏱️', title: t.tech3Title, desc: t.tech3Desc },
                { icon: '❤️', title: t.tech4Title, desc: t.tech4Desc },
              ].map(({ icon, title, desc }) => (
                <div key={title} className="bg-white rounded-3xl border border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.03)] p-8 flex gap-6 hover:shadow-xl transition-all duration-300">
                  <span className="text-4xl shrink-0">{icon}</span>
                  <div>
                    <h3 className="font-black text-xl mb-3 text-slate-900">{title}</h3>
                    <p className="text-slate-500 text-base leading-relaxed font-medium">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-24 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black mb-6 text-slate-900">{t.faqTitle}</h2>
            </div>
            <div className="space-y-6">
              {faqs.map(({ q, a }) => (
                <details
                  key={q}
                  className="group bg-white border border-slate-100 rounded-[2rem] shadow-[0_10px_30px_rgba(0,0,0,0.03)] overflow-hidden transition-all duration-300 open:shadow-xl"
                >
                  <summary className="flex items-center justify-between px-8 py-7 cursor-pointer font-black text-xl text-slate-800 hover:bg-slate-50/50 transition list-none">
                    {q}
                    <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center group-open:rotate-45 transition-transform duration-300">
                      <span className="text-emerald-600 text-3xl leading-none font-light">+</span>
                    </div>
                  </summary>
                  <div className="px-8 pb-8 text-slate-500 leading-relaxed font-medium text-lg border-t border-slate-50">
                    <div className="pt-6">{a}</div>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-32 px-4 bg-emerald-900 relative overflow-hidden text-center">
          <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px'}} />
          <div className="max-w-3xl mx-auto relative z-10">
            <h2 className="text-4xl md:text-6xl font-black mb-8 text-white leading-tight">{t.ctaTitle}</h2>
            <p className="text-emerald-100/80 text-xl mb-12 font-medium leading-relaxed">{t.ctaDesc}</p>
            <Link
              href="/app"
              className="inline-flex items-center gap-2 bg-white text-emerald-900 font-black text-xl px-12 py-6 rounded-2xl shadow-2xl hover:shadow-white/10 hover:-translate-y-1 transition-all"
            >
              {mounted ? translations[language].home.openApp : 'Bắt đầu ngay'}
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
               {mounted ? translations[language].home.footer : '© 2026 BankerRun.'}
            </p>
          </div>
        </footer>
      </main>
    </>
  );
}

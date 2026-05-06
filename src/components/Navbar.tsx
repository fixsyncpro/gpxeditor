'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { translations } from '@/lib/i18n';
import { Globe, Coffee } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const language = useAppStore(s => s.language);
  const setLanguage = useAppStore(s => s.setLanguage);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const t = mounted ? translations[language].nav : translations.en.nav;

  const links = [
    { href: '/', label: t?.about || 'About' },
    { href: '/app', label: t?.app || 'App' },
    { href: '/how-it-works', label: t?.howItWorks || 'How It Works' },
  ];

  const coffeeLabel = mounted && language === 'vi' ? '☕ Ủng hộ' : '☕ Donate';

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-gray-900 hover:opacity-80 transition">
          <span className="text-2xl">🏦</span>
          <span>Banker<span className="text-emerald-600">Run</span></span>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          <nav className="flex items-center gap-1 hidden md:flex">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  pathname === href
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                {label}
              </Link>
            ))}
            <Link
              href="/#buy-me-coffee"
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all text-amber-600 hover:bg-amber-50 hover:text-amber-700 flex items-center gap-1.5"
            >
              {coffeeLabel}
            </Link>
          </nav>

          {mounted && (
            <button 
              onClick={() => setLanguage(language === 'en' ? 'vi' : 'en')}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-all border border-transparent hover:border-gray-200"
            >
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'en' ? 'Tiếng Việt' : 'English'}</span>
            </button>
          )}

          <nav className="flex items-center gap-1 md:hidden">
             <Link
                href="/app"
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-all bg-emerald-600 text-white shadow-sm',
                )}
              >
                {t?.app || 'App'}
              </Link>
              <Link
                href="/#buy-me-coffee"
                className="px-3 py-2 rounded-lg text-sm font-medium transition-all bg-amber-500 text-white shadow-sm"
              >
                ☕
              </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

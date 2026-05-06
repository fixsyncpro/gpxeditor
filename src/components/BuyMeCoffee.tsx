'use client';

import { useAppStore } from '@/store/useAppStore';
import { translations } from '@/lib/i18n';
import { Coffee, Heart, Sparkles, Copy, Check } from 'lucide-react';
import { useEffect, useState } from 'react';

const SUPPORTERS = [
  { name: 'Kaka', message: 'You are brilliant! Thanks for the tool!', amount: 2, emoji: '🌟' },
  { name: 'Runner_VN', message: 'Cảm ơn bạn rất nhiều!', amount: 1, emoji: '🏃' },
  { name: 'Someone', message: 'Thanks for this amazing app', amount: 3, emoji: '☕' },
  { name: 'Anh Tuấn', message: 'Ủng hộ dev Việt Nam 💪', amount: 1, emoji: '🇻🇳' },
  { name: 'StravaFan', message: 'Keep up the great work!', amount: 5, emoji: '⭐' },
];

// Bank info for VietQR
const BANK_ID = 'BIDV'; 
const ACCOUNT_NO = '8804588705'; // Example account
const ACCOUNT_NAME = 'NGUYEN VAN VUONG';
const TEMPLATE = 'compact2';

function getVietQRUrl(amount: number, message: string) {
  return `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-${TEMPLATE}.png?amount=${amount}&addInfo=${encodeURIComponent(message)}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;
}

export default function BuyMeCoffee() {
  const language = useAppStore(s => s.language);
  const [mounted, setMounted] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(25000);
  const [copied, setCopied] = useState(false);
  const [activeSupporter, setActiveSupporter] = useState(0);

  useEffect(() => setMounted(true), []);

  // Auto-rotate supporters
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSupporter(prev => (prev + 1) % SUPPORTERS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted) return null;

  const t = translations[language].coffee;
  const amounts = [10000, 25000, 50000, 100000];
  const amountLabels = ['10K', '25K', '50K', '100K'];

  const qrUrl = getVietQRUrl(selectedAmount, 'BankerRun Support');

  const handleCopy = async () => {
    await navigator.clipboard.writeText(ACCOUNT_NO);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="buy-me-coffee" className="py-24 px-4 bg-gradient-to-b from-white via-emerald-50/20 to-white">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-sm font-bold px-4 py-1.5 rounded-full mb-6 border border-emerald-200">
            <Coffee className="w-4 h-4" />
            {t.pill}
          </div>
          <h2 className="text-4xl md:text-5xl font-black mb-4 text-slate-900 tracking-tight">{t.title}</h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto font-medium">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left - QR Card */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-400 rounded-3xl blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
            <div className="relative bg-white rounded-3xl border border-emerald-100 shadow-2xl p-8 md:p-10">
              {/* Coffee amount selector */}
              <div className="flex items-center justify-center gap-4 mb-8">
                <span className="text-3xl animate-bounce" style={{ animationDuration: '2s' }}>☕</span>
                <span className="text-slate-300 font-bold text-xl">×</span>
                <div className="flex gap-2.5">
                  {amounts.map((amt, i) => (
                    <button
                      key={amt}
                      onClick={() => setSelectedAmount(amt)}
                      className={`
                        w-14 h-14 rounded-2xl text-sm font-black transition-all duration-300
                        ${selectedAmount === amt
                          ? 'bg-emerald-600 text-white shadow-[0_10px_25px_rgba(5,150,105,0.3)] scale-110'
                          : 'bg-slate-50 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700'
                        }
                      `}
                    >
                      {amountLabels[i]}
                    </button>
                  ))}
                </div>
              </div>

              {/* QR Code */}
              <div className="relative mx-auto w-64 h-64 rounded-3xl overflow-hidden bg-white border-2 border-emerald-50 shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] mb-8 p-2">
                <img
                  src={qrUrl}
                  alt="VietQR Payment"
                  className="w-full h-full object-contain rounded-2xl"
                  loading="lazy"
                />
                {/* Decorative corner badges */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-4 border-l-4 border-emerald-500/30 rounded-tl-xl" />
                <div className="absolute top-4 right-4 w-6 h-6 border-t-4 border-r-4 border-emerald-500/30 rounded-tr-xl" />
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-4 border-l-4 border-emerald-500/30 rounded-bl-xl" />
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-4 border-r-4 border-emerald-500/30 rounded-br-xl" />
              </div>

              {/* Bank info */}
              <div className="bg-slate-50 rounded-2xl p-6 space-y-4 border border-slate-100">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400 font-bold uppercase tracking-wider">{t.bank}</span>
                  <span className="font-black text-slate-700">BIDV Bank</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400 font-bold uppercase tracking-wider">{t.accountNumber}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-emerald-600 text-base">{ACCOUNT_NO}</span>
                    <button
                      onClick={handleCopy}
                      className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 transition-colors"
                      title={t.copy}
                    >
                      {copied ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400 font-bold uppercase tracking-wider">{t.accountName}</span>
                  <span className="font-black text-slate-700">{ACCOUNT_NAME}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 mt-2">
                  <span className="text-slate-400 font-bold uppercase tracking-wider">{t.amount}</span>
                  <span className="text-2xl font-black text-emerald-600">{selectedAmount.toLocaleString('vi-VN')}đ</span>
                </div>
              </div>

              <p className="text-xs text-slate-400 text-center mt-6 font-medium">{t.qrHint}</p>
            </div>
          </div>

          {/* Right - Info + Supporters */}
          <div className="space-y-8">
            {/* Why support */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl p-8 md:p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-[0_10px_20px_rgba(5,150,105,0.2)]">
                  <Heart className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-black text-2xl text-slate-900">{t.whyTitle}</h3>
              </div>
              <p className="text-slate-500 leading-relaxed font-medium mb-8 text-base">{t.whyDesc}</p>
              <div className="space-y-4">
                {[t.reason1, t.reason2, t.reason3].map((reason, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-base text-slate-600 font-medium">{reason}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent supporters */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl p-8 md:p-10">
              <h3 className="font-black text-sm text-slate-400 uppercase tracking-widest mb-6">{t.supporters}</h3>
              <div className="space-y-4">
                {SUPPORTERS.map((s, i) => (
                  <div
                    key={i}
                    className={`
                      flex items-start gap-4 p-4 rounded-2xl transition-all duration-700
                      ${i === activeSupporter ? 'bg-emerald-50 border border-emerald-100 shadow-sm scale-[1.02]' : 'opacity-40 grayscale-[0.5]'}
                    `}
                  >
                    <span className="text-2xl">{s.emoji}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-black text-slate-800 text-base">{s.name}</span>
                        <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                          {s.amount} {s.amount > 1 ? 'coffees' : 'coffee'} ☕
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 font-medium truncate">{s.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

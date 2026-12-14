import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrnamentDivider } from '../components/OrnamentDivider';

export const PoliciesPage: React.FC = () => {
  const { settings } = useStore();
  const [openKey, setOpenKey] = useState<string>('return');

  const sections = [
    { id: 'return', title: 'RETURN POLICY', bullets: settings.policies.returnPolicy },
    { id: 'exchange', title: 'EXCHANGE POLICY', bullets: settings.policies.exchangePolicy },
    { id: 'refund', title: 'REFUND POLICY', bullets: settings.policies.refundPolicy },
    { id: 'cancellation', title: 'CANCELLATION POLICY', bullets: settings.policies.cancellationPolicy },
    { id: 'shipping', title: 'SHIPPING POLICY', bullets: settings.policies.shippingPolicy },
    { id: 'privacy', title: 'PRIVACY POLICY', bullets: settings.policies.privacyPolicy },
    { id: 'terms', title: 'TERMS AND CONDITIONS', bullets: settings.policies.termsConditions },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-[#3E0A16] sm:text-5xl">
          Boutique Policies
        </h1>
        <p className="mt-2 text-xs text-[#6B5454]">
          Transparent customer care at MAHI Sarees and Dresses, Brodipet 5th line, Guntur
        </p>
        <OrnamentDivider />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-4">
        {/* Sticky Table of Contents */}
        <aside className="lg:sticky lg:top-24 h-fit rounded-2xl border border-[#E6D8C3] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#B4235E]">
            Table of Contents
          </p>
          <ul className="mt-3 space-y-2 text-xs">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={() => setOpenKey(s.id)}
                  className={`block rounded-lg px-2.5 py-1.5 font-medium transition ${
                    openKey === s.id
                      ? 'bg-[#3E0A16] text-[#F2C94C]'
                      : 'text-[#3E0A16] hover:bg-[#FBF6EE]'
                  }`}
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        {/* Accordion Sections */}
        <div className="space-y-4 lg:col-span-3">
          {sections.map((s) => {
            const isOpen = openKey === s.id;
            return (
              <section
                id={s.id}
                key={s.id}
                className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#E6D8C3] bg-white"
              >
                <button
                  onClick={() => setOpenKey(isOpen ? '' : s.id)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left"
                >
                  <h2 className="font-display text-xl font-bold text-[#3E0A16]">{s.title}</h2>
                  <ChevronDown
                    className={`h-5 w-5 text-[#B4235E] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#E6D8C3] px-6 py-4">
                    <ul className="list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-[#3B2626]">
                      {s.bullets.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
};

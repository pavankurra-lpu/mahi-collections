import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/notifications';

export const FloatingActions: React.FC = () => {
  const { settings } = useStore();
  const telDigits = settings.phone.replace(/\s+/g, '');

  return (
    <div className="fixed bottom-20 right-4 z-40 flex flex-col gap-2.5 md:bottom-6 md:right-6">
      {/* Mobile Call Now */}
      <a
        href={`tel:+91${telDigits}`}
        aria-label="Call MAHI Sarees and Dresses"
        className="flex md:hidden h-12 w-12 items-center justify-center rounded-full bg-[#3E0A16] text-[#F2C94C] shadow-lg ring-2 ring-[#D4AF37]/60 transition hover:scale-105"
      >
        <Phone className="h-5 w-5" />
      </a>

      {/* Floating WhatsApp */}
      <a
        href={buildWhatsAppUrl(
          'Namaste MAHI Sarees and Dresses! I would like to enquire about your collections.',
          settings.whatsappNumber
        )}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl ring-2 ring-white/80 transition hover:scale-110"
      >
        <MessageCircle className="h-6 w-6 fill-current" />
      </a>
    </div>
  );
};

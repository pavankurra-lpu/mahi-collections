import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/notifications';

export const Footer: React.FC = () => {
  const { categories, settings } = useStore();
  const sareeCats = categories.filter((c) => c.group === 'sarees');
  const dressCats = categories.filter((c) => c.group === 'dresses');
  const moreCats = categories.filter((c) => c.group === 'more');
  const telDigits = settings.phone.replace(/\s+/g, '');

  return (
    <footer className="border-t border-[#D4AF37]/40 bg-[#2A0610] pb-20 text-[#FBF6EE]/85 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              {/* Transparent Logo — no background box */}
              <img
                src={settings.logoUrl || '/logo.png'}
                alt="MAHI Sarees and Dresses"
                className="h-16 w-16 object-contain bg-transparent"
              />
              <div>
                <h3 className="font-display text-2xl font-bold text-[#F2C94C]">
                  MAHI Sarees &amp; Dresses
                </h3>
                <p className="text-xs text-[#FBF6EE]/70">{settings.tagline}</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#FBF6EE]/75">
              Guntur’s premier boutique for authentic Mangalagiri weaves, pure Kanjivaram &amp; Soft Silks, Designer Sarees, and Festive Anarkali Dresses.
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{settings.address}</span>
              </p>
              <a href={`tel:+91${telDigits}`} className="flex items-center gap-2 hover:text-[#F2C94C]">
                <Phone className="h-4 w-4 text-[#D4AF37]" /> +91 {settings.phone}
              </a>
              <a
                href={buildWhatsAppUrl('Namaste MAHI Sarees and Dresses!', settings.whatsappNumber)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-[#F2C94C]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" /> WhatsApp: +91 {settings.phone}
              </a>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2 hover:text-[#F2C94C]">
                <Mail className="h-4 w-4 text-[#D4AF37]" /> {settings.email}
              </a>
            </div>
          </div>

          {/* Sarees */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#F2C94C]">Sarees Collection</h4>
            <ul className="mt-3 space-y-1.5 text-xs">
              {sareeCats.map((c) => (
                <li key={c.id}>
                  <Link to={`/collections/${c.slug}`} className="hover:text-[#F2C94C]">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Dresses & More */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#F2C94C]">Dresses &amp; Edits</h4>
            <ul className="mt-3 space-y-1.5 text-xs">
              {dressCats.map((c) => (
                <li key={c.id}>
                  <Link to={`/collections/${c.slug}`} className="hover:text-[#F2C94C]">
                    {c.name}
                  </Link>
                </li>
              ))}
              {moreCats.slice(0, 3).map((c) => (
                <li key={c.id}>
                  <Link to={`/collections/${c.slug}`} className="text-[#F2C94C]/90 hover:underline">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Links */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#F2C94C]">Boutique Care</h4>
            <ul className="mt-3 space-y-1.5 text-xs">
              <li><Link to="/policies#return" className="hover:text-[#F2C94C]">Return Policy</Link></li>
              <li><Link to="/policies#exchange" className="hover:text-[#F2C94C]">Exchange Policy</Link></li>
              <li><Link to="/policies#refund" className="hover:text-[#F2C94C]">Refund Policy</Link></li>
              <li><Link to="/policies#cancellation" className="hover:text-[#F2C94C]">Cancellation Policy</Link></li>
              <li><Link to="/policies#shipping" className="hover:text-[#F2C94C]">Shipping Policy</Link></li>
              <li><Link to="/policies#privacy" className="hover:text-[#F2C94C]">Privacy Policy</Link></li>
              <li><Link to="/policies#terms" className="hover:text-[#F2C94C]">Terms &amp; Conditions</Link></li>
              <li><Link to="/about" className="hover:text-[#F2C94C]">About MAHI</Link></li>
              <li><Link to="/contact" className="hover:text-[#F2C94C]">Contact Us</Link></li>
            </ul>
          </div>
        </div>

        {/* Payment Badges & Copyright */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#D4AF37]/20 pt-6 text-xs text-[#FBF6EE]/65 sm:flex-row">
          <p>© {new Date().getFullYear()} MAHI Sarees and Dresses, Brodipet 5th Line, Guntur. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {['UPI', 'Razorpay', 'Visa / Mastercard', 'RuPay', 'NetBanking', 'COD'].map((badge) => (
              <span
                key={badge}
                className="rounded border border-[#D4AF37]/30 bg-[#3E0A16] px-2 py-0.5 text-[#F2C94C]"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

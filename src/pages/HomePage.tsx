import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  Camera,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Sparkles,
  Star,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/notifications';
import type { HomeSectionId } from '../types/store';
import { OrnamentDivider } from '../components/OrnamentDivider';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';

function useCountdown(targetIso: string) {
  const [diff, setDiff] = useState(() => Math.max(0, new Date(targetIso).getTime() - Date.now()));
  useEffect(() => {
    const id = setInterval(() => {
      setDiff(Math.max(0, new Date(targetIso).getTime() - Date.now()));
    }, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

export const HomePage: React.FC = () => {
  const { products, categories, homepage, settings, showToast } = useStore();
  const [heroIdx, setHeroIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'exclusive-designs' | 'best-sellers'>('exclusive-designs');
  const [testiIdx, setTestiIdx] = useState(0);
  const [waPhone, setWaPhone] = useState('');
  const countdown = useCountdown(homepage.festivalCountdownTarget);

  const visibleProducts = products.filter((p) => p.visible);
  const sareeCats = categories.filter((c) => c.group === 'sarees').sort((a, b) => a.order - b.order);
  const dressCats = categories.filter((c) => c.group === 'dresses').sort((a, b) => a.order - b.order);

  const newArrivals = visibleProducts.filter((p) => p.collections.includes('new-arrivals'));
  const premiumProducts = visibleProducts.filter((p) => p.collections.includes('premium-collection'));
  const tabbedProducts = visibleProducts.filter((p) => p.collections.includes(activeTab));

  useEffect(() => {
    if (homepage.heroSlides.length <= 1) return;
    const t = setInterval(() => {
      setHeroIdx((i) => (i + 1) % homepage.heroSlides.length);
    }, 5500);
    return () => clearInterval(t);
  }, [homepage.heroSlides.length]);

  useEffect(() => {
    if (homepage.testimonials.length <= 1) return;
    const t = setInterval(() => {
      setTestiIdx((i) => (i + 1) % homepage.testimonials.length);
    }, 6000);
    return () => clearInterval(t);
  }, [homepage.testimonials.length]);

  const telDigits = settings.phone.replace(/\s+/g, '');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waPhone.trim()) return;
    showToast('Thank you! You are subscribed to MAHI VIP offers.');
    setWaPhone('');
  };

  const renderSection = (sectionId: HomeSectionId) => {
    if (homepage.hiddenSections.includes(sectionId)) return null;

    switch (sectionId) {
      case 'hero': {
        const slide = homepage.heroSlides[heroIdx] || homepage.heroSlides[0];
        if (!slide) return null;
        return (
          <section key="hero" className="relative h-[78vh] min-h-[480px] max-h-[760px] w-full overflow-hidden bg-[#2B0610]">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0.3, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.2 }}
                transition={{ duration: 0.85 }}
                className="absolute inset-0"
              >
                <SmartImage src={slide.image} alt={slide.title} className="h-full w-full" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#2B0610]/90 via-[#3E0A16]/65 to-transparent" />
              </motion.div>
            </AnimatePresence>

            {/* Subtle Gold Sparkle Particles */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {[...Array(8)].map((_, idx) => (
                <motion.span
                  key={idx}
                  animate={{ y: [0, -18, 0], opacity: [0.25, 0.85, 0.25] }}
                  transition={{ duration: 3.5 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute h-1.5 w-1.5 rounded-full bg-[#F2C94C]"
                  style={{ left: `${12 + idx * 11}%`, top: `${20 + (idx % 3) * 24}%` }}
                />
              ))}
            </div>

            <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-5 sm:px-8">
              <motion.span
                key={`b-${slide.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#3E0A16]/75 px-3.5 py-1 text-[11px] font-medium tracking-[0.2em] text-[#F2C94C] backdrop-blur"
              >
                <Sparkles className="h-3.5 w-3.5" /> {slide.badge}
              </motion.span>
              <motion.h1
                key={`t-${slide.id}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mt-4 max-w-2xl font-display text-4xl font-bold leading-tight text-[#F2C94C] sm:text-6xl"
              >
                {slide.title}
              </motion.h1>
              <motion.p
                key={`s-${slide.id}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-3 max-w-xl text-sm leading-relaxed text-[#FBF6EE]/90 sm:text-base"
              >
                {slide.subtitle}
              </motion.p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to={slide.ctaPrimaryLink}
                  className="btn-shine rounded-full bg-[#D4AF37] px-7 py-3 text-sm font-semibold text-[#2A0610] shadow-lg transition hover:bg-[#F2C94C]"
                >
                  {slide.ctaPrimaryText}
                </Link>
                <Link
                  to={slide.ctaSecondaryLink}
                  className="rounded-full border border-[#F2C94C]/80 bg-[#3E0A16]/60 px-7 py-3 text-sm font-semibold text-[#FBF6EE] backdrop-blur transition hover:bg-[#5A0F22]"
                >
                  {slide.ctaSecondaryText}
                </Link>
              </div>
            </div>

            {/* Slide Controls */}
            {homepage.heroSlides.length > 1 && (
              <div className="absolute bottom-5 right-5 z-10 flex items-center gap-2">
                <button
                  onClick={() =>
                    setHeroIdx((i) => (i - 1 + homepage.heroSlides.length) % homepage.heroSlides.length)
                  }
                  aria-label="Previous slide"
                  className="rounded-full bg-[#3E0A16]/75 p-2 text-[#F2C94C] backdrop-blur hover:bg-[#3E0A16]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex gap-1.5">
                  {homepage.heroSlides.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => setHeroIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === heroIdx ? 'w-6 bg-[#F2C94C]' : 'w-2 bg-white/50'
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => setHeroIdx((i) => (i + 1) % homepage.heroSlides.length)}
                  aria-label="Next slide"
                  className="rounded-full bg-[#3E0A16]/75 p-2 text-[#F2C94C] backdrop-blur hover:bg-[#3E0A16]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </section>
        );
      }

      case 'marquee':
        return (
          <div key="marquee" className="overflow-hidden border-y border-[#D4AF37]/40 bg-[#5A0F22] py-2.5 text-xs font-medium tracking-wide text-[#F2C94C]">
            <div className="animate-marquee whitespace-nowrap">
              <span className="mx-8">{homepage.marqueeText}</span>
              <span className="mx-8">{homepage.marqueeText}</span>
            </div>
          </div>
        );

      case 'shop-by-category':
        return (
          <section key="shop-by-category" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold text-[#3E0A16] sm:text-4xl">
                Shop by Category
              </h2>
              <OrnamentDivider />
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {[
                {
                  title: 'Sarees Collection',
                  sub: '10 Signature Weaves — Kanjivaram, Soft Silk, Mangalagiri, Ikkat & more',
                  img: sareeCats[0]?.image,
                  link: '/collections/sarees',
                },
                {
                  title: 'Dresses Collection',
                  sub: '8 Boutique Styles — Anarkalis, Chinon, Ready-to-Wear & Festive Sets',
                  img: dressCats[1]?.image,
                  link: '/collections/dresses',
                },
              ].map((tile) => (
                <Link
                  key={tile.title}
                  to={tile.link}
                  className="group relative aspect-[16/10] overflow-hidden rounded-3xl border-2 border-[#D4AF37]/40 shadow-lg transition-all duration-500 hover:border-[#D4AF37] hover:shadow-2xl"
                >
                  <SmartImage
                    src={tile.img}
                    alt={tile.title}
                    className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2B0610]/90 via-[#3E0A16]/35 to-transparent" />
                  <div className="absolute inset-x-6 bottom-6">
                    <h3 className="font-display text-3xl font-bold text-[#F2C94C]">{tile.title}</h3>
                    <p className="mt-1 text-xs text-[#FBF6EE]/90 sm:text-sm">{tile.sub}</p>
                    <span className="mt-3 inline-block rounded-full border border-[#F2C94C] px-4 py-1.5 text-xs font-semibold text-[#F2C94C] transition group-hover:bg-[#F2C94C] group-hover:text-[#3E0A16]">
                      Explore Now →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );

      case 'saree-strip':
        return (
          <section key="saree-strip" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#3E0A16] sm:text-3xl">
                  Sarees by Craft &amp; Weave
                </h2>
                <p className="text-xs text-[#6B5454]">Swipe to explore all 10 saree collections</p>
              </div>
              <Link to="/collections/sarees" className="text-xs font-semibold text-[#B4235E] hover:underline">
                View All →
              </Link>
            </div>
            <div className="no-scrollbar mt-5 flex gap-4 overflow-x-auto pb-2">
              {sareeCats.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/collections/${cat.slug}`}
                  className="group flex w-24 shrink-0 flex-col items-center text-center sm:w-28"
                >
                  <div className="h-22 w-22 overflow-hidden rounded-full border-2 border-[#D4AF37]/60 p-0.5 transition group-hover:scale-105 group-hover:border-[#B4235E] sm:h-24 sm:w-24">
                    <SmartImage src={cat.image} alt={cat.name} className="h-full w-full rounded-full" />
                  </div>
                  <span className="mt-2 text-xs font-medium text-[#3E0A16] group-hover:text-[#B4235E]">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );

      case 'dress-strip':
        return (
          <section key="dress-strip" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#3E0A16] sm:text-3xl">
                  Dresses &amp; Ethnic Silhouettes
                </h2>
                <p className="text-xs text-[#6B5454]">Curated ready-to-wear &amp; festive sets</p>
              </div>
              <Link to="/collections/dresses" className="text-xs font-semibold text-[#B4235E] hover:underline">
                View All →
              </Link>
            </div>
            <div className="no-scrollbar mt-5 flex gap-4 overflow-x-auto pb-2">
              {dressCats.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/collections/${cat.slug}`}
                  className="group flex w-24 shrink-0 flex-col items-center text-center sm:w-28"
                >
                  <div className="h-22 w-22 overflow-hidden rounded-full border-2 border-[#B4235E]/50 p-0.5 transition group-hover:scale-105 group-hover:border-[#D4AF37] sm:h-24 sm:w-24">
                    <SmartImage src={cat.image} alt={cat.name} className="h-full w-full rounded-full" />
                  </div>
                  <span className="mt-2 text-xs font-medium text-[#3E0A16] group-hover:text-[#B4235E]">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );

      case 'new-arrivals':
        return (
          <section key="new-arrivals" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="text-center">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B4235E]">
                Fresh from the Loom
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-[#3E0A16] sm:text-4xl">
                New Arrivals
              </h2>
              <OrnamentDivider />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {newArrivals.slice(0, 8).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link
                to="/collections/new-arrivals"
                className="inline-block rounded-full border border-[#3E0A16] px-7 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#3E0A16] transition hover:bg-[#3E0A16] hover:text-[#F2C94C]"
              >
                View All New Arrivals
              </Link>
            </div>
          </section>
        );

      case 'premium-collection':
        return (
          <section
            key="premium-collection"
            className="bg-gradient-to-b from-[#2B0610] via-[#3E0A16] to-[#2B0610] py-14 text-[#FBF6EE]"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="text-center">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#F2C94C]">
                  Heirloom Bridal &amp; Silk Edit
                </span>
                <h2 className="mt-1 font-display text-3xl font-bold text-[#F2C94C] sm:text-4xl">
                  Premium Collection
                </h2>
                <OrnamentDivider dark />
              </div>
              <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {premiumProducts.slice(0, 4).map((p) => (
                  <ProductCard key={p.id} product={p} darkSurface />
                ))}
              </div>
            </div>
          </section>
        );

      case 'festive-wedding':
        return (
          <section key="festive-wedding" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Festive Specials with Countdown */}
              <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/50 bg-[#5A0F22] p-7 text-[#FBF6EE] shadow-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2C94C]/20 px-3 py-1 text-[11px] font-semibold text-[#F2C94C]">
                  <Clock className="h-3.5 w-3.5" /> LIMITED FESTIVE OFFER
                </span>
                <h3 className="mt-3 font-display text-3xl font-bold text-[#F2C94C]">
                  {homepage.festivalBannerTitle}
                </h3>
                <p className="mt-1 text-sm text-[#FBF6EE]/85">{homepage.festivalBannerSubtitle}</p>

                <div className="mt-5 flex gap-3">
                  {[
                    { label: 'Days', val: countdown.days },
                    { label: 'Hrs', val: countdown.hours },
                    { label: 'Min', val: countdown.mins },
                    { label: 'Sec', val: countdown.secs },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="flex min-w-14 flex-col items-center rounded-xl border border-[#D4AF37]/40 bg-[#2B0610]/80 px-2.5 py-2"
                    >
                      <span className="font-display text-2xl font-bold text-[#F2C94C]">
                        {String(c.val).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] uppercase text-[#FBF6EE]/70">{c.label}</span>
                    </div>
                  ))}
                </div>

                <Link
                  to="/collections/festive-specials"
                  className="btn-shine mt-6 inline-block rounded-full bg-[#D4AF37] px-6 py-2.5 text-xs font-semibold text-[#2A0610]"
                >
                  Shop Festive Specials →
                </Link>
              </div>

              {/* Wedding Collection */}
              <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/50 bg-[#3E0A16] p-7 text-[#FBF6EE] shadow-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B4235E] px-3 py-1 text-[11px] font-semibold text-white">
                  MUHURTHAM &amp; TROUSSEAU
                </span>
                <h3 className="mt-3 font-display text-3xl font-bold text-[#F2C94C]">
                  {homepage.weddingBannerTitle}
                </h3>
                <p className="mt-1 text-sm text-[#FBF6EE]/85">{homepage.weddingBannerSubtitle}</p>
                <p className="mt-4 text-xs text-[#FBF6EE]/75">
                  Book a private bridal styling session or live WhatsApp video call from our Brodipet 5th Line boutique.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/collections/wedding-collection"
                    className="btn-shine rounded-full bg-[#F2C94C] px-6 py-2.5 text-xs font-semibold text-[#2A0610]"
                  >
                    Explore Wedding Edit →
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      'Namaste! I would like to book a Bridal Video Call consultation.',
                      settings.whatsappNumber
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-[#F2C94C]/70 px-5 py-2.5 text-xs font-semibold text-[#F2C94C]"
                  >
                    Book Video Call
                  </a>
                </div>
              </div>
            </div>
          </section>
        );

      case 'exclusive-bestsellers':
        return (
          <section key="exclusive-bestsellers" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <h2 className="font-display text-3xl font-bold text-[#3E0A16]">
                Curated Boutique Favourites
              </h2>
              <div className="flex rounded-full border border-[#D4AF37]/50 bg-white p-1">
                {[
                  { id: 'exclusive-designs', label: 'Exclusive Designs' },
                  { id: 'best-sellers', label: 'Best Sellers' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as 'exclusive-designs' | 'best-sellers')}
                    className={`rounded-full px-5 py-1.5 text-xs font-semibold transition ${
                      activeTab === tab.id
                        ? 'bg-[#3E0A16] text-[#F2C94C]'
                        : 'text-[#3E0A16] hover:bg-[#FBF6EE]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {tabbedProducts.slice(0, 8).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        );

      case 'why-mahi':
        return (
          <section key="why-mahi" className="border-y border-[#E6D8C3] bg-white py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="text-center">
                <h2 className="font-display text-3xl font-bold text-[#3E0A16]">Why Choose MAHI</h2>
                <OrnamentDivider />
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    icon: Award,
                    title: 'Authentic Fabrics',
                    desc: 'Pure Mangalagiri, Kanjivaram, Soft Silk & handloom weaves sourced directly.',
                  },
                  {
                    icon: Sparkles,
                    title: 'Handpicked Designs',
                    desc: 'Every saree and dress is individually curated for drape, zari & finish.',
                  },
                  {
                    icon: PackageCheck,
                    title: 'Secure Packaging',
                    desc: 'Tamper-proof boutique gift packaging with pan-India tracked dispatch.',
                  },
                  {
                    icon: Headphones,
                    title: 'Easy Support',
                    desc: 'Direct WhatsApp & phone assistance at +91 73820 57157.',
                  },
                ].map((item) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="rounded-2xl border border-[#E6D8C3] bg-[#FBF6EE] p-5 text-center"
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#3E0A16] text-[#F2C94C]">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold text-[#3E0A16]">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B5454]">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'testimonials':
        return (
          <section key="testimonials" className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6">
            <h2 className="font-display text-3xl font-bold text-[#3E0A16]">Words from Our Patrons</h2>
            <OrnamentDivider />
            {homepage.testimonials.length > 0 && (
              <div className="mt-6 rounded-3xl border border-[#D4AF37]/40 bg-white p-7 shadow-lg">
                <div className="flex justify-center gap-1 text-[#D4AF37]">
                  {[...Array(homepage.testimonials[testiIdx]?.rating || 5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 font-display text-xl italic leading-relaxed text-[#2A1A1A] sm:text-2xl">
                  “{homepage.testimonials[testiIdx]?.text}”
                </p>
                <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#B4235E]">
                  {homepage.testimonials[testiIdx]?.name} • {homepage.testimonials[testiIdx]?.city}
                </p>
                <p className="text-[11px] text-[#8C7575]">
                  Purchased: {homepage.testimonials[testiIdx]?.itemPurchased}
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  {homepage.testimonials.map((t, idx) => (
                    <button
                      key={t.id}
                      onClick={() => setTestiIdx(idx)}
                      aria-label={`Testimonial ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === testiIdx ? 'w-6 bg-[#3E0A16]' : 'w-2 bg-[#D8C7B0]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        );

      case 'gallery':
        return (
          <section key="gallery" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#3E0A16]">
                  Boutique Lookbook
                </h2>
                <p className="text-xs text-[#6B5454]">Follow @mahisarees.guntur for daily reels</p>
              </div>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B4235E] px-4 py-1.5 text-xs font-semibold text-[#B4235E] hover:bg-[#B4235E] hover:text-white"
              >
                <Camera className="h-3.5 w-3.5" /> Follow Us
              </a>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {homepage.galleryImages.map((g) => (
                <div
                  key={g.id}
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-[#E6D8C3]"
                >
                  <SmartImage
                    src={g.image}
                    alt={g.caption}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-2.5 opacity-0 transition group-hover:opacity-100">
                    <span className="text-[11px] font-medium text-white">{g.caption}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'visit-store':
        return (
          <section key="visit-store" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="grid overflow-hidden rounded-3xl border border-[#D4AF37]/40 bg-white shadow-xl lg:grid-cols-2">
              <div className="flex flex-col justify-center p-7 sm:p-10">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B4235E]">
                  Visit Our Guntur Boutique
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold text-[#3E0A16]">
                  MAHI Sarees &amp; Dresses
                </h2>
                <p className="mt-3 flex items-start gap-2 text-sm text-[#4B3636]">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#B4235E]" />
                  <span>{homepage.storeAddress}</span>
                </p>
                <p className="mt-2 text-xs text-[#6B5454]">
                  Open Daily: 10:00 AM – 9:00 PM • Personal styling &amp; bridal trousseau assistance available.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={`tel:+91${telDigits}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#3E0A16] px-5 py-2.5 text-xs font-semibold text-[#F2C94C]"
                  >
                    <Phone className="h-4 w-4" /> Call +91 {settings.phone}
                  </a>
                  <a
                    href={buildWhatsAppUrl('Namaste! I want directions / details for MAHI Boutique.', settings.whatsappNumber)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp Us
                  </a>
                  <a
                    href={homepage.storeMapLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#3E0A16] px-5 py-2.5 text-xs font-semibold text-[#3E0A16]"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </div>
              <div className="min-h-[300px] bg-[#EFE4D4]">
                <iframe
                  title="MAHI Sarees and Dresses Location"
                  src={homepage.storeMapEmbedUrl}
                  className="h-full w-full min-h-[300px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </section>
        );

      case 'newsletter':
        return (
          <section key="newsletter" className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
            <div className="rounded-3xl bg-gradient-to-r from-[#3E0A16] via-[#5A0F22] to-[#3E0A16] p-7 text-center text-[#FBF6EE] shadow-xl sm:p-10">
              <h2 className="font-display text-3xl font-bold text-[#F2C94C]">
                Join MAHI VIP Offers
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#FBF6EE]/85">
                Get early access to new Mangalagiri weaves, festive sales &amp; WhatsApp-only previews.
              </p>
              <form
                onSubmit={handleSubscribe}
                className="mx-auto mt-5 flex max-w-md flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="text"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="Enter WhatsApp number or Email"
                  className="flex-1 rounded-full bg-white px-4 py-2.5 text-xs text-[#2A1A1A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-shine rounded-full bg-[#D4AF37] px-6 py-2.5 text-xs font-semibold text-[#2A0610] hover:bg-[#F2C94C]"
                >
                  Join VIP Club
                </button>
              </form>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return <main>{homepage.sectionOrder.map((id) => renderSection(id))}</main>;
};

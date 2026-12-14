import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Grid,
  Heart,
  Home,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatINR } from '../lib/notifications';
import { SmartImage } from './SmartImage';

export const Header: React.FC = () => {
  const {
    categories,
    products,
    cartCount,
    cartPulseKey,
    setCartOpen,
    wishlist,
    settings,
  } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<'sarees' | 'dresses' | 'more' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveMega(null);
    setSearchFocused(false);
  }, [location.pathname, location.search]);

  const sareeCats = useMemo(
    () => categories.filter((c) => c.group === 'sarees').sort((a, b) => a.order - b.order),
    [categories]
  );
  const dressCats = useMemo(
    () => categories.filter((c) => c.group === 'dresses').sort((a, b) => a.order - b.order),
    [categories]
  );
  const moreCats = useMemo(
    () => categories.filter((c) => c.group === 'more').sort((a, b) => a.order - b.order),
    [categories]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.visible &&
          (p.name.toLowerCase().includes(q) ||
            p.subcategory.toLowerCase().includes(q) ||
            p.fabric.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [searchQuery, products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/collections/all?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchFocused(false);
    setMobileSearchOpen(false);
  };

  const telDigits = settings.phone.replace(/\s+/g, '');

  return (
    <>
      {/* Top Contact Strip */}
      <div className="bg-[#3E0A16] px-4 py-1.5 text-[11px] text-[#FBF6EE]/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <a
              href={`tel:+91${telDigits}`}
              className="flex items-center gap-1 hover:text-[#F2C94C]"
            >
              <Phone className="h-3 w-3 text-[#D4AF37]" /> +91 {settings.phone}
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="hidden sm:flex items-center gap-1 hover:text-[#F2C94C]"
            >
              <Mail className="h-3 w-3 text-[#D4AF37]" /> {settings.email}
            </a>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:flex items-center gap-1 text-[#F2C94C]">
              <MapPin className="h-3 w-3" /> {settings.address}
            </span>
            <Link to="/admin" className="text-[10px] uppercase tracking-wider text-[#F2C94C]/80 hover:text-[#F2C94C]">
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        onMouseLeave={() => setActiveMega(null)}
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? 'border-[#D4AF37]/30 bg-[#FBF6EE]/90 shadow-md backdrop-blur-lg'
            : 'border-[#E6D8C3] bg-[#FBF6EE]'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
          {/* Mobile Hamburger + Logo */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-1.5 text-[#3E0A16] hover:bg-[#EFE4D4] lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>

            <Link to="/" className="flex items-center gap-2.5">
              {/* Transparent circular logo — no background box or shadow */}
              <img
                src={settings.logoUrl || '/logo.png'}
                alt="MAHI Sarees and Dresses Logo"
                className="h-11 w-11 sm:h-13 sm:w-13 object-contain bg-transparent"
              />
              <div className="leading-tight">
                <span className="block font-display text-xl sm:text-2xl font-bold tracking-wide text-[#3E0A16]">
                  MAHI
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#B4235E]">
                  Sarees &amp; Dresses
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation with Mega Menus */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#2A1A1A]">
            <Link to="/" className="hover:text-[#B4235E] transition">
              Home
            </Link>

            <button
              onMouseEnter={() => setActiveMega('sarees')}
              onClick={() => navigate('/collections/sarees')}
              className="flex items-center gap-1 py-2 hover:text-[#B4235E] transition"
            >
              Sarees <ChevronDown className="h-3.5 w-3.5" />
            </button>

            <button
              onMouseEnter={() => setActiveMega('dresses')}
              onClick={() => navigate('/collections/dresses')}
              className="flex items-center gap-1 py-2 hover:text-[#B4235E] transition"
            >
              Dresses <ChevronDown className="h-3.5 w-3.5" />
            </button>

            <button
              onMouseEnter={() => setActiveMega('more')}
              onClick={() => navigate('/collections/new-arrivals')}
              className="flex items-center gap-1 py-2 hover:text-[#B4235E] transition"
            >
              More Collections <ChevronDown className="h-3.5 w-3.5" />
            </button>

            <Link to="/about" className="hover:text-[#B4235E] transition">
              About
            </Link>
            <Link to="/contact" className="hover:text-[#B4235E] transition">
              Contact
            </Link>
          </nav>

          {/* Desktop Search Bar */}
          <div className="relative hidden md:block w-60 lg:w-72">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Kanjivaram, Anarkali..."
                className="w-full rounded-full border border-[#D8C7B0] bg-white/90 py-2 pl-9 pr-4 text-xs text-[#2A1A1A] placeholder:text-[#8C7575] focus:border-[#D4AF37] focus:outline-none"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#8C7575]" />
            </form>

            {searchFocused && searchQuery.trim() && (
              <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-white shadow-2xl">
                {searchResults.length === 0 ? (
                  <p className="p-4 text-xs text-[#6B5454]">No matching sarees or dresses found.</p>
                ) : (
                  <ul>
                    {searchResults.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={`/product/${p.slug}`}
                          className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#FBF6EE]"
                        >
                          <SmartImage src={p.images[0]} alt={p.name} className="h-11 w-9 rounded-md" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-[#3E0A16]">{p.name}</p>
                            <p className="text-[11px] text-[#B4235E]">{formatINR(p.price)}</p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Search"
              className="rounded-full p-2 text-[#3E0A16] hover:bg-[#EFE4D4] md:hidden"
            >
              <Search className="h-5 w-5" />
            </button>

            <a
              href={buildWhatsAppUrl('Namaste MAHI Sarees and Dresses!', settings.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="hidden sm:flex rounded-full p-2 text-[#128C7E] hover:bg-[#25D366]/15"
            >
              <MessageCircle className="h-5 w-5" />
            </a>

            <Link
              to="/account"
              aria-label="Account"
              className="rounded-full p-2 text-[#3E0A16] hover:bg-[#EFE4D4]"
            >
              <User className="h-5 w-5" />
            </Link>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative rounded-full p-2 text-[#3E0A16] hover:bg-[#EFE4D4]"
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B4235E] px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <motion.button
              key={cartPulseKey}
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.18, 1] }}
              transition={{ duration: 0.35 }}
              onClick={() => setCartOpen(true)}
              aria-label="Open Cart"
              className="relative rounded-full bg-[#3E0A16] p-2 text-[#F2C94C] shadow hover:bg-[#5A0F22]"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F2C94C] px-1 text-[10px] font-bold text-[#3E0A16]">
                  {cartCount}
                </span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Mobile Search Bar Dropdown */}
        {mobileSearchOpen && (
          <div className="border-t border-[#E6D8C3] bg-[#FBF6EE] px-4 py-2.5 md:hidden">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Sarees, Dresses, Fabrics..."
                className="w-full rounded-full border border-[#D8C7B0] bg-white py-2 pl-9 pr-4 text-xs"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#8C7575]" />
            </form>
          </div>
        )}

        {/* Mega Menu Dropdown */}
        <AnimatePresence>
          {activeMega && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-x-0 top-full hidden border-b border-[#D4AF37]/40 bg-[#FBF6EE]/98 shadow-2xl backdrop-blur-xl lg:block"
            >
              <div className="mx-auto max-w-7xl px-6 py-6">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-[#3E0A16]">
                    {activeMega === 'sarees'
                      ? 'Sarees Collection (10 Categories)'
                      : activeMega === 'dresses'
                      ? 'Dresses Collection (8 Categories)'
                      : 'More Curated Collections'}
                  </h3>
                  <Link
                    to={
                      activeMega === 'sarees'
                        ? '/collections/sarees'
                        : activeMega === 'dresses'
                        ? '/collections/dresses'
                        : '/collections/new-arrivals'
                    }
                    className="text-xs font-semibold text-[#B4235E] hover:underline"
                  >
                    View All →
                  </Link>
                </div>
                <div className="grid grid-cols-5 gap-3">
                  {(activeMega === 'sarees'
                    ? sareeCats
                    : activeMega === 'dresses'
                    ? dressCats
                    : moreCats
                  ).map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/collections/${cat.slug}`}
                      className="group flex items-center gap-2.5 rounded-xl border border-[#E6D8C3] bg-white p-2.5 transition hover:border-[#D4AF37] hover:shadow"
                    >
                      <SmartImage
                        src={cat.image}
                        alt={cat.name}
                        className="h-11 w-11 shrink-0 rounded-full"
                      />
                      <span className="text-xs font-semibold text-[#3E0A16] group-hover:text-[#B4235E]">
                        {cat.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Hamburger Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-[#FBF6EE] shadow-2xl"
            >
              <div className="flex items-center justify-between bg-[#3E0A16] px-4 py-3.5 text-[#FBF6EE]">
                <div className="flex items-center gap-2">
                  <img
                    src={settings.logoUrl || '/logo.png'}
                    alt="MAHI Logo"
                    className="h-9 w-9 object-contain bg-transparent"
                  />
                  <span className="font-display text-lg font-bold text-[#F2C94C]">MAHI Boutique</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-5 p-4 text-sm">
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#B4235E]">
                    Sarees Collection
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {sareeCats.map((c) => (
                      <Link
                        key={c.id}
                        to={`/collections/${c.slug}`}
                        className="rounded-lg px-2.5 py-1.5 text-[#2A1A1A] hover:bg-[#EFE4D4]"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#B4235E]">
                    Dresses Collection
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {dressCats.map((c) => (
                      <Link
                        key={c.id}
                        to={`/collections/${c.slug}`}
                        className="rounded-lg px-2.5 py-1.5 text-[#2A1A1A] hover:bg-[#EFE4D4]"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#B4235E]">
                    More Collections
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {moreCats.map((c) => (
                      <Link
                        key={c.id}
                        to={`/collections/${c.slug}`}
                        className="rounded-lg px-2.5 py-1.5 text-[#2A1A1A] hover:bg-[#EFE4D4]"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#E6D8C3] pt-3 flex flex-col gap-2">
                  <Link to="/policies" className="font-medium text-[#3E0A16]">Policies</Link>
                  <Link to="/about" className="font-medium text-[#3E0A16]">About Us</Link>
                  <Link to="/contact" className="font-medium text-[#3E0A16]">Contact Store</Link>
                  <Link to="/admin" className="font-medium text-[#B4235E]">Admin Panel</Link>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#D4AF37]/40 bg-[#FBF6EE]/95 py-1.5 text-[10px] font-medium text-[#3E0A16] backdrop-blur-lg md:hidden"
      >
        <Link to="/" className="flex flex-col items-center justify-center gap-0.5 py-1">
          <Home className="h-4 w-4" />
          <span>Home</span>
        </Link>
        <Link to="/collections/sarees" className="flex flex-col items-center justify-center gap-0.5 py-1">
          <Grid className="h-4 w-4" />
          <span>Categories</span>
        </Link>
        <button
          onClick={() => setMobileSearchOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 py-1"
        >
          <Search className="h-4 w-4" />
          <span>Search</span>
        </button>
        <Link to="/wishlist" className="relative flex flex-col items-center justify-center gap-0.5 py-1">
          <Heart className="h-4 w-4" />
          <span>Wishlist</span>
          {wishlist.length > 0 && (
            <span className="absolute right-4 top-0.5 h-3.5 min-w-3.5 rounded-full bg-[#B4235E] px-1 text-center text-[9px] text-white">
              {wishlist.length}
            </span>
          )}
        </Link>
        <button
          onClick={() => setCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Cart</span>
          {cartCount > 0 && (
            <span className="absolute right-4 top-0.5 h-3.5 min-w-3.5 rounded-full bg-[#3E0A16] px-1 text-center text-[9px] text-[#F2C94C]">
              {cartCount}
            </span>
          )}
        </button>
      </nav>
    </>
  );
};

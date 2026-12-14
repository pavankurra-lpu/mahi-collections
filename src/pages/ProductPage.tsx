import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, MessageCircle, Share2, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatINR } from '../lib/notifications';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';

export const ProductPage: React.FC = () => {
  const { slug } = useParams();
  const {
    products,
    addToCart,
    toggleWishlist,
    isWishlisted,
    markViewed,
    recentlyViewed,
    settings,
    showToast,
  } = useStore();

  const product = products.find((p) => p.slug === slug);
  const [activeImg, setActiveImg] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'care' | 'shipping'>('details');

  useEffect(() => {
    if (!product) return;
    setActiveImg(0);
    setSelectedColor(product.colors[0]?.name || 'Default');
    setSelectedSize(product.sizes[0] || 'Free Size');
    markViewed(product.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product?.id]);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.visible && p.id !== product.id && p.category === product.category)
      .slice(0, 4);
  }, [products, product]);

  const recentList = useMemo(() => {
    if (!product) return [];
    return recentlyViewed
      .filter((id) => id !== product.id)
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [recentlyViewed, products, product]);

  if (!product) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#3E0A16]">Product Not Found</h1>
        <Link
          to="/collections/sarees"
          className="mt-4 inline-block rounded-full bg-[#3E0A16] px-6 py-2.5 text-xs font-semibold text-[#F2C94C]"
        >
          Browse Sarees
        </Link>
      </main>
    );
  }

  const discount =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;
  const wishlisted = isWishlisted(product.id);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
        return;
      } catch {
        // fallback
      }
    }
    await navigator.clipboard.writeText(url);
    showToast('Product link copied!');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Schema.org Product JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            image: product.images,
            description: product.description,
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: product.price,
              availability:
                product.stock > 0
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
            },
          }),
        }}
      />

      {/* Breadcrumb */}
      <nav className="mb-5 text-xs text-[#6B5454]">
        <Link to="/" className="hover:underline">Home</Link> /{' '}
        <Link to={`/collections/${product.category}`} className="capitalize hover:underline">
          {product.category}
        </Link>{' '}
        / <span className="text-[#3E0A16] font-medium">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div className="space-y-3">
          <div className="group relative aspect-[3/4] overflow-hidden rounded-3xl border border-[#E6D8C3] bg-white">
            <SmartImage
              src={product.images[activeImg] || product.images[0]}
              alt={product.name}
              className="h-full w-full transition-transform duration-500 group-hover:scale-110"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImg(idx)}
                  className={`h-20 w-16 overflow-hidden rounded-xl border-2 ${
                    activeImg === idx ? 'border-[#3E0A16]' : 'border-transparent'
                  }`}
                >
                  <SmartImage src={img} alt={`${product.name} ${idx + 1}`} className="h-full w-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B4235E]">
            {product.subcategory}
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#3E0A16] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-[#3E0A16]">{formatINR(product.price)}</span>
            {product.mrp > product.price && (
              <>
                <span className="text-base line-through text-[#8C7575]">
                  {formatINR(product.mrp)}
                </span>
                <span className="rounded-full bg-[#B4235E] px-2.5 py-0.5 text-xs font-semibold text-white">
                  Save {discount}%
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-[#6B5454]">Inclusive of all taxes • Pan-India shipping</p>

          {/* Stock badge */}
          <p className={`mt-3 text-xs font-semibold ${product.stock > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
            {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Currently Out of Stock'}
          </p>

          {/* Colors */}
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5454]">
              Colour: <span className="text-[#3E0A16]">{selectedColor}</span>
            </p>
            <div className="mt-2 flex gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setSelectedColor(c.name)}
                  className={`h-8 w-8 rounded-full border-2 transition ${
                    selectedColor === c.name
                      ? 'border-[#3E0A16] scale-110 ring-2 ring-[#D4AF37]'
                      : 'border-white'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Sizes */}
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5454]">Size</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                    selectedSize === s
                      ? 'border-[#3E0A16] bg-[#3E0A16] text-[#F2C94C]'
                      : 'border-[#D8C7B0] bg-white text-[#2A1A1A]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => addToCart(product, selectedColor, selectedSize)}
              disabled={product.stock === 0}
              className="btn-shine flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3E0A16] py-3.5 text-sm font-semibold text-[#F2C94C] shadow-lg hover:bg-[#5A0F22] disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" /> Add to Bag
            </button>
            <a
              href={buildWhatsAppUrl(
                `Namaste MAHI Sarees and Dresses! I want to buy:\n*${product.name}*\nPrice: ${formatINR(
                  product.price
                )}\nColour: ${selectedColor} | Size: ${selectedSize}\nImage: ${product.images[0]}`,
                settings.whatsappNumber
              )}
              target="_blank"
              rel="noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3.5 text-sm font-semibold text-white shadow-lg hover:bg-[#1EB958]"
            >
              <MessageCircle className="h-4 w-4" /> Buy on WhatsApp
            </a>
          </div>

          <div className="mt-3 flex gap-3">
            <button
              onClick={() => toggleWishlist(product.id)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D8C7B0] bg-white py-2.5 text-xs font-semibold text-[#3E0A16]"
            >
              <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#B4235E] text-[#B4235E]' : ''}`} />
              {wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
            <button
              onClick={handleShare}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D8C7B0] bg-white px-4 py-2.5 text-xs font-semibold text-[#3E0A16]"
            >
              <Share2 className="h-4 w-4" /> Share
            </button>
          </div>

          {/* Info Tabs */}
          <div className="mt-8 border-t border-[#E6D8C3] pt-5">
            <div className="flex gap-5 border-b border-[#E6D8C3] text-xs font-semibold">
              {[
                { id: 'details', label: 'Details' },
                { id: 'care', label: 'Fabric & Care' },
                { id: 'shipping', label: 'Shipping & Returns' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as typeof activeTab)}
                  className={`pb-2.5 transition ${
                    activeTab === t.id
                      ? 'border-b-2 border-[#3E0A16] text-[#3E0A16]'
                      : 'text-[#8C7575]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="mt-4 text-xs leading-relaxed text-[#4B3636]">
              {activeTab === 'details' && (
                <div className="space-y-2">
                  <p>{product.description}</p>
                  <p><strong>Fabric:</strong> {product.fabric}</p>
                  <p><strong>Occasion:</strong> {product.occasion}</p>
                </div>
              )}
              {activeTab === 'care' && <p>{product.careInstructions}</p>}
              {activeTab === 'shipping' && (
                <div className="space-y-2">
                  <p className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-[#B4235E]" /> Dispatched within 24–48 hours from Brodipet, Guntur.
                  </p>
                  <p className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#B4235E]" />
                    48-hour return/exchange for damaged, defective or wrong items.{' '}
                    <Link to="/policies" className="font-semibold underline">Read Policies</Link>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-[#3E0A16]">You May Also Love</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentList.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-[#3E0A16]">Recently Viewed</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {recentList.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

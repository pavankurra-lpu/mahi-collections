import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatINR } from '../lib/notifications';
import { SmartImage } from './SmartImage';

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct, addToCart, settings } = useStore();
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedColor(quickViewProduct.colors[0]?.name || 'Default');
      setSelectedSize(quickViewProduct.sizes[0] || 'Free Size');
    }
  }, [quickViewProduct]);

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4 backdrop-blur-sm"
          onClick={() => setQuickViewProduct(null)}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-3xl overflow-hidden rounded-t-3xl sm:rounded-3xl bg-[#FBF6EE] shadow-2xl md:grid-cols-2 max-h-[90vh] overflow-y-auto"
          >
            <button
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#3E0A16] shadow hover:bg-[#3E0A16] hover:text-[#F2C94C]"
            >
              <X className="h-4 w-4" />
            </button>

            <SmartImage
              src={quickViewProduct.images[0]}
              alt={quickViewProduct.name}
              fallbackTitle={quickViewProduct.subcategory}
              className="aspect-[3/4] w-full"
            />

            <div className="flex flex-col p-5 sm:p-6">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#B4235E]">
                {quickViewProduct.subcategory}
              </span>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#3E0A16]">
                {quickViewProduct.name}
              </h3>
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="text-xl font-bold text-[#3E0A16]">
                  {formatINR(quickViewProduct.price)}
                </span>
                {quickViewProduct.mrp > quickViewProduct.price && (
                  <span className="text-sm line-through text-[#8C7575]">
                    {formatINR(quickViewProduct.mrp)}
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#4B3636]">
                {quickViewProduct.description}
              </p>

              {/* Colors */}
              <div className="mt-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B5454]">
                  Colour: {selectedColor}
                </span>
                <div className="mt-1.5 flex gap-2">
                  {quickViewProduct.colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      className={`h-7 w-7 rounded-full border-2 transition ${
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
              <div className="mt-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B5454]">
                  Size
                </span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {quickViewProduct.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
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

              <div className="mt-auto flex flex-col gap-2.5 pt-6">
                <button
                  onClick={() => {
                    addToCart(quickViewProduct, selectedColor, selectedSize);
                    setQuickViewProduct(null);
                  }}
                  className="btn-shine flex w-full items-center justify-center gap-2 rounded-xl bg-[#3E0A16] py-3 text-sm font-semibold text-[#F2C94C] hover:bg-[#5A0F22]"
                >
                  <ShoppingBag className="h-4 w-4" /> Add to Bag
                </button>
                <a
                  href={buildWhatsAppUrl(
                    `Namaste MAHI! I want to order:\n*${quickViewProduct.name}*\nPrice: ${formatINR(
                      quickViewProduct.price
                    )}\nColour: ${selectedColor} | Size: ${selectedSize}\nImage: ${
                      quickViewProduct.images[0]
                    }`,
                    settings.whatsappNumber
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366] bg-[#25D366]/10 py-2.5 text-sm font-semibold text-[#128C7E] hover:bg-[#25D366]/20"
                >
                  <MessageCircle className="h-4 w-4" /> Buy on WhatsApp
                </a>
                <Link
                  to={`/product/${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="flex items-center justify-center gap-1 pt-1 text-xs font-medium text-[#5A0F22] hover:underline"
                >
                  View Full Details <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

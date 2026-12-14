import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Product } from '../types/store';
import { formatINR } from '../lib/notifications';
import { useStore } from '../context/StoreContext';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  darkSurface?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, darkSurface = false }) => {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  const wishlisted = isWishlisted(product.id);
  const discount =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.45 }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 ${
        darkSurface
          ? 'border-[#D4AF37]/30 bg-[#4A0C1B]/70 text-[#FBF6EE] hover:border-[#F2C94C]/70'
          : 'border-[#E6D8C3] bg-white text-[#2A1A1A] hover:border-[#D4AF37] hover:shadow-xl hover:shadow-[#3E0A16]/10'
      }`}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            fallbackTitle={product.subcategory}
            className="h-full w-full transition-transform duration-700 group-hover:scale-105"
          />
          {product.images[1] && (
            <SmartImage
              src={product.images[1]}
              alt={`${product.name} alternate view`}
              fallbackTitle={product.subcategory}
              className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-[#B4235E] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white shadow">
              {discount}% OFF
            </span>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <span className="rounded-full bg-[#3E0A16]/90 px-2.5 py-0.5 text-[10px] font-medium text-[#F2C94C]">
              Only {product.stock} left
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <motion.button
          whileTap={{ scale: 1.35 }}
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition ${
            wishlisted
              ? 'bg-[#B4235E] text-white shadow-md'
              : 'bg-white/85 text-[#3E0A16] hover:bg-[#3E0A16] hover:text-[#F2C94C]'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </motion.button>

        {/* Quick View & Add Slide-up */}
        <div className="absolute inset-x-2.5 bottom-2.5 flex translate-y-2 gap-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
          <button
            onClick={() => setQuickViewProduct(product)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/95 py-2 text-xs font-medium text-[#3E0A16] shadow-md backdrop-blur hover:bg-[#FBF6EE]"
          >
            <Eye className="h-3.5 w-3.5" /> Quick View
          </button>
          <button
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            className="btn-shine flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#3E0A16] py-2 text-xs font-medium text-[#F2C94C] shadow-md hover:bg-[#5A0F22] disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" /> {product.stock === 0 ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-3.5">
        <span
          className={`text-[11px] font-medium uppercase tracking-wider ${
            darkSurface ? 'text-[#F2C94C]/85' : 'text-[#B4235E]'
          }`}
        >
          {product.subcategory}
        </span>
        <Link
          to={`/product/${product.slug}`}
          className={`mt-1 line-clamp-2 font-display text-lg font-semibold leading-snug hover:underline ${
            darkSurface ? 'text-[#FBF6EE]' : 'text-[#2A1A1A]'
          }`}
        >
          {product.name}
        </Link>
        <p className={`mt-0.5 text-xs ${darkSurface ? 'text-[#FBF6EE]/70' : 'text-[#6B5454]'}`}>
          {product.fabric}
        </p>

        {/* Color Dots */}
        <div className="mt-2 flex items-center gap-1.5">
          {product.colors.slice(0, 4).map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="h-3.5 w-3.5 rounded-full border border-[#D4AF37]/60"
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>

        {/* Price + Mobile Add Button */}
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-baseline gap-2">
            <span
              className={`text-base font-bold ${
                darkSurface ? 'text-[#F2C94C]' : 'text-[#3E0A16]'
              }`}
            >
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span
                className={`text-xs line-through ${
                  darkSurface ? 'text-[#FBF6EE]/50' : 'text-[#8C7575]'
                }`}
              >
                {formatINR(product.mrp)}
              </span>
            )}
          </div>
          <button
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            className="sm:hidden rounded-lg bg-[#3E0A16] px-2.5 py-1.5 text-xs font-medium text-[#F2C94C]"
          >
            Add
          </button>
        </div>
      </div>
    </motion.article>
  );
};

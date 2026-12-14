import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/notifications';
import { SmartImage } from './SmartImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    cartSubtotal,
    settings,
  } = useStore();

  const freeLeft = Math.max(0, settings.freeShippingThreshold - cartSubtotal);
  const progressPct = Math.min(100, (cartSubtotal / settings.freeShippingThreshold) * 100);

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
          onClick={() => setCartOpen(false)}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-[#FBF6EE] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6D8C3] bg-[#3E0A16] px-5 py-4 text-[#FBF6EE]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#F2C94C]" />
                <h2 className="font-display text-xl font-semibold">Your Boutique Bag</h2>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="rounded-full p-1.5 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="border-b border-[#E6D8C3] bg-white/70 px-5 py-3">
              <p className="text-xs font-medium text-[#3E0A16]">
                {freeLeft === 0
                  ? '✨ You unlocked FREE Pan-India Shipping!'
                  : `Add ${formatINR(freeLeft)} more for FREE Pan-India Shipping`}
              </p>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E6D8C3]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5A0F22] to-[#D4AF37] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-12 w-12 text-[#D4AF37]" />
                  <p className="mt-3 font-display text-xl font-semibold text-[#3E0A16]">
                    Your bag is empty
                  </p>
                  <p className="mt-1 text-xs text-[#6B5454]">
                    Explore our handpicked sarees &amp; boutique dresses.
                  </p>
                  <Link
                    to="/collections/sarees"
                    onClick={() => setCartOpen(false)}
                    className="mt-5 rounded-xl bg-[#3E0A16] px-5 py-2.5 text-xs font-semibold text-[#F2C94C]"
                  >
                    Shop Sarees
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cart.map((item) => (
                    <li
                      key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`}
                      className="flex gap-3.5 rounded-2xl border border-[#E6D8C3] bg-white p-3"
                    >
                      <SmartImage
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="h-24 w-20 shrink-0 rounded-xl"
                      />
                      <div className="flex flex-1 flex-col">
                        <Link
                          to={`/product/${item.product.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="line-clamp-1 font-display text-base font-semibold text-[#3E0A16]"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-[11px] text-[#6B5454]">
                          {item.selectedColor} • {item.selectedSize}
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#3E0A16]">
                          {formatINR(item.product.price)}
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-lg border border-[#E6D8C3]">
                            <button
                              onClick={() =>
                                updateCartQty(
                                  item.product.id,
                                  item.selectedColor,
                                  item.selectedSize,
                                  item.quantity - 1
                                )
                              }
                              aria-label="Decrease quantity"
                              className="p-1.5 text-[#3E0A16] hover:bg-[#FBF6EE]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                            <button
                              onClick={() =>
                                updateCartQty(
                                  item.product.id,
                                  item.selectedColor,
                                  item.selectedSize,
                                  item.quantity + 1
                                )
                              }
                              aria-label="Increase quantity"
                              className="p-1.5 text-[#3E0A16] hover:bg-[#FBF6EE]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            onClick={() =>
                              removeFromCart(
                                item.product.id,
                                item.selectedColor,
                                item.selectedSize
                              )
                            }
                            aria-label="Remove item"
                            className="p-1.5 text-[#8C7575] hover:text-[#B4235E]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-[#E6D8C3] bg-white p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6B5454]">Subtotal</span>
                  <span className="text-lg font-bold text-[#3E0A16]">
                    {formatINR(cartSubtotal)}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#8C7575]">
                  Coupons &amp; shipping calculated at checkout.
                </p>
                <Link
                  to="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="btn-shine mt-4 flex w-full items-center justify-center rounded-xl bg-[#3E0A16] py-3.5 text-sm font-semibold text-[#F2C94C] shadow-lg hover:bg-[#5A0F22]"
                >
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const { products, wishlist } = useStore();
  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#3E0A16]">Your Wishlist</h1>
      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-[#E6D8C3] bg-white p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#B4235E]" />
          <p className="mt-3 font-display text-xl font-semibold text-[#3E0A16]">
            No saved items yet
          </p>
          <Link
            to="/collections/sarees"
            className="mt-5 inline-block rounded-full bg-[#3E0A16] px-6 py-2.5 text-xs font-semibold text-[#F2C94C]"
          >
            Explore Sarees
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  );
};

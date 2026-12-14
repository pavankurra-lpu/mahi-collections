import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/notifications';
import type { MoreCollectionSlug } from '../types/store';
import { ProductCard } from '../components/ProductCard';

export const CollectionPage: React.FC = () => {
  const { slug = 'all' } = useParams();
  const [searchParams] = useSearchParams();
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const { products, categories } = useStore();

  const [maxPrice, setMaxPrice] = useState(20000);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedFabric, setSelectedFabric] = useState('');
  const [selectedOccasion, setSelectedOccasion] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'popular'>('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const currentCategory = categories.find((c) => c.slug === slug);

  const pageTitle = useMemo(() => {
    if (q) return `Search results for "${searchParams.get('q')}"`;
    if (slug === 'sarees') return 'Sarees Collection';
    if (slug === 'dresses') return 'Dresses Collection';
    if (slug === 'all') return 'All Collections';
    return currentCategory?.name || slug.replace(/-/g, ' ');
  }, [slug, q, searchParams, currentCategory]);

  const baseProducts = useMemo(() => {
    return products.filter((p) => {
      if (!p.visible) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      if (slug === 'all') return true;
      if (slug === 'sarees' || slug === 'dresses') return p.category === slug;
      if (currentCategory && (currentCategory.group === 'sarees' || currentCategory.group === 'dresses')) {
        return p.subcategory.toLowerCase() === currentCategory.name.toLowerCase();
      }
      return p.collections.includes(slug as MoreCollectionSlug);
    });
  }, [products, slug, q, currentCategory]);

  const chips = useMemo(() => {
    if (slug === 'sarees' || currentCategory?.group === 'sarees') {
      return categories.filter((c) => c.group === 'sarees');
    }
    if (slug === 'dresses' || currentCategory?.group === 'dresses') {
      return categories.filter((c) => c.group === 'dresses');
    }
    return categories.filter((c) => c.group === 'more');
  }, [slug, currentCategory, categories]);

  const allFabrics = useMemo(
    () => Array.from(new Set(baseProducts.map((p) => p.fabric))),
    [baseProducts]
  );
  const allOccasions = useMemo(
    () => Array.from(new Set(baseProducts.map((p) => p.occasion))),
    [baseProducts]
  );
  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    baseProducts.forEach((p) => p.colors.forEach((c) => map.set(c.name, c.hex)));
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [baseProducts]);

  const filtered = useMemo(() => {
    return baseProducts
      .filter((p) => p.price <= maxPrice)
      .filter((p) => !selectedColor || p.colors.some((c) => c.name === selectedColor))
      .filter((p) => !selectedFabric || p.fabric === selectedFabric)
      .filter((p) => !selectedOccasion || p.occasion === selectedOccasion)
      .filter((p) => !inStockOnly || p.stock > 0)
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'popular') return b.popularity - a.popularity;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [baseProducts, maxPrice, selectedColor, selectedFabric, selectedOccasion, inStockOnly, sortBy]);

  const clearFilters = () => {
    setMaxPrice(20000);
    setSelectedColor('');
    setSelectedFabric('');
    setSelectedOccasion('');
    setInStockOnly(false);
  };

  const FilterPanel = () => (
    <div className="space-y-6 text-xs">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-[#3E0A16]">Filters</h3>
        <button onClick={clearFilters} className="font-semibold text-[#B4235E] hover:underline">
          Reset
        </button>
      </div>

      <div>
        <label className="font-semibold text-[#3E0A16]">
          Max Price: {formatINR(maxPrice)}
        </label>
        <input
          type="range"
          min={1500}
          max={20000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-2 w-full accent-[#5A0F22]"
        />
      </div>

      <div>
        <p className="font-semibold text-[#3E0A16]">Colour</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {allColors.map((c) => (
            <button
              key={c.name}
              onClick={() => setSelectedColor(selectedColor === c.name ? '' : c.name)}
              title={c.name}
              className={`h-6 w-6 rounded-full border-2 ${
                selectedColor === c.name ? 'border-[#3E0A16] ring-2 ring-[#D4AF37]' : 'border-white'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="font-semibold text-[#3E0A16]">Fabric</p>
        <div className="mt-2 space-y-1.5">
          {allFabrics.map((f) => (
            <label key={f} className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="fabric"
                checked={selectedFabric === f}
                onChange={() => setSelectedFabric(selectedFabric === f ? '' : f)}
                className="accent-[#5A0F22]"
              />
              <span>{f}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="font-semibold text-[#3E0A16]">Occasion</p>
        <div className="mt-2 space-y-1.5">
          {allOccasions.map((o) => (
            <label key={o} className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="occasion"
                checked={selectedOccasion === o}
                onChange={() => setSelectedOccasion(selectedOccasion === o ? '' : o)}
                className="accent-[#5A0F22]"
              />
              <span>{o}</span>
            </label>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 font-medium text-[#3E0A16]">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="accent-[#5A0F22]"
        />
        In Stock Only
      </label>
    </div>
  );

  return (
    <main className="pb-16">
      {/* Category Banner */}
      <div className="bg-gradient-to-r from-[#2B0610] via-[#4A0C1B] to-[#3E0A16] px-4 py-10 text-center text-[#FBF6EE]">
        <nav className="mb-2 flex items-center justify-center gap-1.5 text-xs text-[#F2C94C]/80">
          <Link to="/" className="hover:underline">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="capitalize">{pageTitle}</span>
        </nav>
        <h1 className="font-display text-3xl font-bold capitalize text-[#F2C94C] sm:text-5xl">
          {pageTitle}
        </h1>
        {currentCategory?.description && (
          <p className="mx-auto mt-2 max-w-xl text-xs text-[#FBF6EE]/80 sm:text-sm">
            {currentCategory.description}
          </p>
        )}
      </div>

      {/* Subcategory Chips */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
          {chips.map((c) => (
            <Link
              key={c.id}
              to={`/collections/${c.slug}`}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                slug === c.slug
                  ? 'border-[#3E0A16] bg-[#3E0A16] text-[#F2C94C]'
                  : 'border-[#D8C7B0] bg-white text-[#3E0A16] hover:border-[#D4AF37]'
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        {/* Toolbar */}
        <div className="mt-4 flex items-center justify-between border-b border-[#E6D8C3] pb-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#3E0A16] px-3 py-1.5 text-xs font-semibold text-[#3E0A16] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
            </button>
            <span className="text-xs text-[#6B5454]">{filtered.length} designs</span>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort products"
            className="rounded-xl border border-[#D8C7B0] bg-white px-3 py-1.5 text-xs font-medium text-[#3E0A16]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Popularity</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        {/* Layout: Sidebar + Grid */}
        <div className="mt-6 grid gap-8 lg:grid-cols-4">
          <aside className="hidden rounded-2xl border border-[#E6D8C3] bg-white p-5 lg:block h-fit">
            <FilterPanel />
          </aside>

          <div className="lg:col-span-3">
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-[#E6D8C3] bg-white p-10 text-center">
                <p className="font-display text-2xl font-semibold text-[#3E0A16]">
                  No products match your filters
                </p>
                <button
                  onClick={clearFilters}
                  className="mt-4 rounded-full bg-[#3E0A16] px-5 py-2 text-xs font-semibold text-[#F2C94C]"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-80 max-w-[85vw] overflow-y-auto bg-[#FBF6EE] p-5"
          >
            <div className="mb-4 flex justify-end">
              <button onClick={() => setMobileFiltersOpen(false)}>
                <X className="h-5 w-5 text-[#3E0A16]" />
              </button>
            </div>
            <FilterPanel />
          </div>
        </div>
      )}
    </main>
  );
};

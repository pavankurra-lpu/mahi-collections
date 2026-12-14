import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/notifications';
import type {
  CategoryItem,
  HomeSectionId,
  MainCategory,
  MoreCollectionSlug,
  Order,
  OrderStatus,
  Product,
} from '../types/store';

type AdminTab = 'products' | 'categories' | 'homepage' | 'orders' | 'coupons' | 'settings';

const ADMIN_PASS =
  (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined) || 'mahi@guntur2026';

const ALL_COLLECTIONS: MoreCollectionSlug[] = [
  'new-arrivals',
  'premium-collection',
  'festive-specials',
  'wedding-collection',
  'exclusive-designs',
  'best-sellers',
];

export const AdminPage: React.FC = () => {
  const {
    products,
    setProducts,
    categories,
    setCategories,
    homepage,
    setHomepage,
    orders,
    updateOrderStatus,
    coupons,
    setCoupons,
    settings,
    setSettings,
    resetStoreToDefaults,
    showToast,
  } = useStore();

  const [authed, setAuthed] = useState(() => sessionStorage.getItem('mahi_admin_ok') === '1');
  const [passInput, setPassInput] = useState('');
  const [tab, setTab] = useState<AdminTab>('products');

  // Product Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState<MainCategory>('sarees');
  const [pSub, setPSub] = useState('Designer Sarees');
  const [pPrice, setPPrice] = useState(4990);
  const [pMrp, setPMrp] = useState(6500);
  const [pFabric, setPFabric] = useState('Pure Silk');
  const [pOccasion, setPOccasion] = useState('Festive & Wedding');
  const [pStock, setPStock] = useState(10);
  const [pDesc, setPDesc] = useState('');
  const [pImages, setPImages] = useState('');
  const [pCols, setPCols] = useState<MoreCollectionSlug[]>(['new-arrivals']);
  const [pFeatured, setPFeatured] = useState(true);

  // Category add state
  const [newCatName, setNewCatName] = useState('');
  const [newCatGroup, setNewCatGroup] = useState<'sarees' | 'dresses' | 'more'>('sarees');
  const [newCatImg, setNewCatImg] = useState('');

  // Coupon add state
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponPct, setNewCouponPct] = useState(10);
  const [newCouponMin, setNewCouponMin] = useState(1999);

  // Invoice Print state
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  const uniqueCustomers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; email: string; city: string; orders: number; spent: number }>();
    orders.forEach((o) => {
      const prev = map.get(o.phone) || {
        name: o.customerName,
        phone: o.phone,
        email: o.email,
        city: o.city,
        orders: 0,
        spent: 0,
      };
      map.set(o.phone, {
        ...prev,
        orders: prev.orders + 1,
        spent: prev.spent + o.total,
      });
    });
    return Array.from(map.values());
  }, [orders]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput === ADMIN_PASS) {
      sessionStorage.setItem('mahi_admin_ok', '1');
      setAuthed(true);
    } else {
      showToast('Incorrect admin password');
    }
  };

  if (!authed) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <form
          onSubmit={handleLogin}
          className="rounded-3xl border border-[#D4AF37]/50 bg-white p-7 shadow-xl"
        >
          <div className="flex items-center gap-2.5 text-[#3E0A16]">
            <Lock className="h-6 w-6 text-[#D4AF37]" />
            <h1 className="font-display text-2xl font-bold">MAHI Admin Panel</h1>
          </div>
          <p className="mt-1 text-xs text-[#6B5454]">
            Enter boutique admin password to manage products, orders &amp; homepage.
          </p>
          <input
            type="password"
            required
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            placeholder="Admin Password"
            className="mt-4 w-full rounded-xl border border-[#D8C7B0] px-4 py-2.5 text-xs"
          />
          <button
            type="submit"
            className="btn-shine mt-4 w-full rounded-xl bg-[#3E0A16] py-3 text-xs font-semibold text-[#F2C94C]"
          >
            Unlock Admin
          </button>
        </form>
      </main>
    );
  }

  const resetProductForm = () => {
    setEditingId(null);
    setPName('');
    setPPrice(4990);
    setPMrp(6500);
    setPDesc('');
    setPImages('');
    setPCols(['new-arrivals']);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const imgs = pImages
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const slug = pName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (editingId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? {
                ...p,
                name: pName,
                slug,
                category: pCat,
                subcategory: pSub,
                collections: pCols,
                price: Number(pPrice),
                mrp: Number(pMrp),
                fabric: pFabric,
                occasion: pOccasion,
                stock: Number(pStock),
                featured: pFeatured,
                description: pDesc || p.description,
                images: imgs.length > 0 ? imgs : p.images,
                isPlaceholder: false,
              }
            : p
        )
      );
      showToast('Product updated');
    } else {
      const newProd: Product = {
        id: `prod-${Date.now()}`,
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        name: pName,
        category: pCat,
        subcategory: pSub,
        collections: pCols,
        price: Number(pPrice),
        mrp: Number(pMrp),
        fabric: pFabric,
        colors: [{ name: 'Maroon', hex: '#5A0F22' }],
        sizes: pCat === 'sarees' ? ['Free Size (6.3m with Blouse)'] : ['S', 'M', 'L', 'XL'],
        occasion: pOccasion,
        stock: Number(pStock),
        featured: pFeatured,
        visible: true,
        images:
          imgs.length > 0
            ? imgs
            : ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80'],
        description: pDesc || 'Handpicked luxury boutique piece from MAHI Sarees and Dresses.',
        careInstructions: 'Dry clean recommended.',
        createdAt: new Date().toISOString(),
        popularity: 80,
      };
      setProducts((prev) => [newProd, ...prev]);
      showToast('Product added');
    }
    resetProductForm();
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = reader.result;
        if (typeof res === 'string') {
          setPImages((prev) => (prev ? `${prev}, ${res}` : res));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r?\n/).filter(Boolean);
      const added: Product[] = [];
      lines.slice(1).forEach((line, idx) => {
        const [name, category, subcategory, price, mrp, fabric, stock, image] = line
          .split(',')
          .map((s) => s.trim());
        if (!name) return;
        added.push({
          id: `csv-${Date.now()}-${idx}`,
          slug: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx}`,
          name,
          category: category === 'dresses' ? 'dresses' : 'sarees',
          subcategory: subcategory || 'Designer Sarees',
          collections: ['new-arrivals'],
          price: Number(price) || 3999,
          mrp: Number(mrp) || 4999,
          fabric: fabric || 'Silk',
          colors: [{ name: 'Maroon', hex: '#5A0F22' }],
          sizes: ['Free Size'],
          occasion: 'Festive',
          stock: Number(stock) || 5,
          featured: false,
          visible: true,
          images: [image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80'],
          description: 'Imported via CSV.',
          careInstructions: 'Dry clean only.',
          createdAt: new Date().toISOString(),
          popularity: 75,
        });
      });
      if (added.length > 0) {
        setProducts((prev) => [...added, ...prev]);
        showToast(`Imported ${added.length} products from CSV`);
      }
    };
    reader.readAsText(file);
  };

  const exportOrdersCsv = () => {
    const headers = 'OrderId,Date,Customer,Phone,City,Total,Payment,Status\n';
    const rows = orders
      .map(
        (o) =>
          `${o.id},${o.createdAt},"${o.customerName}",${o.phone},"${o.city}",${o.total},${o.paymentMethod},${o.status}`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mahi-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const moveCategory = (id: string, dir: -1 | 1) => {
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      if (idx < 0 || idx + dir < 0 || idx + dir >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(idx + dir, 0, item);
      return copy.map((c, i) => ({ ...c, order: i + 1 }));
    });
  };

  const moveSection = (id: HomeSectionId, dir: -1 | 1) => {
    setHomepage((prev) => {
      const idx = prev.sectionOrder.indexOf(id);
      if (idx < 0 || idx + dir < 0 || idx + dir >= prev.sectionOrder.length) return prev;
      const copy = [...prev.sectionOrder];
      const [item] = copy.splice(idx, 1);
      copy.splice(idx + dir, 0, item);
      return { ...prev, sectionOrder: copy };
    });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6D8C3] pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#3E0A16]">
            MAHI Boutique Admin Panel
          </h1>
          <p className="text-xs text-[#6B5454]">
            Edit products, categories, homepage sections, orders, coupons &amp; site settings without code.
          </p>
        </div>
        <button
          onClick={resetStoreToDefaults}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#B4235E] px-3.5 py-2 text-xs font-semibold text-[#B4235E]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
        </button>
      </div>

      {/* Tabs */}
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2">
        {(
          [
            ['products', `Products (${products.length})`],
            ['categories', `Categories (${categories.length})`],
            ['homepage', 'Homepage Manager'],
            ['orders', `Orders (${orders.length})`],
            ['coupons', 'Customers & Coupons'],
            ['settings', 'Site Settings & Policies'],
          ] as [AdminTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === id
                ? 'bg-[#3E0A16] text-[#F2C94C]'
                : 'border border-[#D8C7B0] bg-white text-[#3E0A16]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUCTS */}
      {tab === 'products' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <form
            onSubmit={handleSaveProduct}
            className="space-y-3 rounded-2xl border border-[#E6D8C3] bg-white p-5 text-xs h-fit"
          >
            <h2 className="font-display text-xl font-bold text-[#3E0A16]">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h2>
            <input
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Product Name *"
              className="w-full rounded-lg border border-[#D8C7B0] px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={pCat}
                onChange={(e) => setPCat(e.target.value as MainCategory)}
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              >
                <option value="sarees">Sarees</option>
                <option value="dresses">Dresses</option>
              </select>
              <select
                value={pSub}
                onChange={(e) => setPSub(e.target.value)}
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              >
                {categories
                  .filter((c) => c.group === pCat)
                  .map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                required
                value={pPrice}
                onChange={(e) => setPPrice(Number(e.target.value))}
                placeholder="Price ₹"
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              />
              <input
                type="number"
                value={pMrp}
                onChange={(e) => setPMrp(Number(e.target.value))}
                placeholder="MRP ₹"
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              />
              <input
                type="number"
                value={pStock}
                onChange={(e) => setPStock(Number(e.target.value))}
                placeholder="Stock"
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={pFabric}
                onChange={(e) => setPFabric(e.target.value)}
                placeholder="Fabric"
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              />
              <input
                value={pOccasion}
                onChange={(e) => setPOccasion(e.target.value)}
                placeholder="Occasion"
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              />
            </div>
            <textarea
              rows={2}
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              placeholder="Description"
              className="w-full rounded-lg border border-[#D8C7B0] px-3 py-2"
            />
            <textarea
              rows={2}
              value={pImages}
              onChange={(e) => setPImages(e.target.value)}
              placeholder="Image URLs (comma separated) or upload below"
              className="w-full rounded-lg border border-[#D8C7B0] px-3 py-2"
            />
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#D4AF37] px-3 py-2 text-[#3E0A16]">
              <Upload className="h-4 w-4" /> Upload Product Images
              <input type="file" multiple accept="image/*" onChange={handleImageFileUpload} className="hidden" />
            </label>

            <div>
              <p className="font-semibold text-[#3E0A16]">Collections Tags</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ALL_COLLECTIONS.map((col) => {
                  const active = pCols.includes(col);
                  return (
                    <button
                      type="button"
                      key={col}
                      onClick={() =>
                        setPCols((prev) =>
                          active ? prev.filter((c) => c !== col) : [...prev, col]
                        )
                      }
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        active ? 'bg-[#3E0A16] text-[#F2C94C]' : 'bg-[#FBF6EE] text-[#3E0A16]'
                      }`}
                    >
                      {col}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={pFeatured}
                onChange={(e) => setPFeatured(e.target.checked)}
              />
              <span>Featured Product</span>
            </label>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#3E0A16] py-2.5 font-semibold text-[#F2C94C]"
              >
                {editingId ? 'Save Changes' : 'Add Product'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="rounded-xl border border-[#D8C7B0] px-4 py-2.5"
                >
                  Cancel
                </button>
              )}
            </div>

            {/* Bulk CSV Upload */}
            <div className="border-t border-[#E6D8C3] pt-3">
              <p className="font-semibold text-[#3E0A16]">Bulk Upload via CSV</p>
              <p className="text-[10px] text-[#6B5454]">
                Columns: name,category,subcategory,price,mrp,fabric,stock,image
              </p>
              <input type="file" accept=".csv" onChange={handleCsvUpload} className="mt-1.5 text-[11px]" />
            </div>
          </form>

          {/* Product List */}
          <div className="space-y-3 lg:col-span-2">
            {products.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6D8C3] bg-white p-3.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="h-14 w-12 rounded-lg object-cover bg-[#EFE4D4]"
                  />
                  <div>
                    <p className="font-bold text-[#3E0A16]">{p.name}</p>
                    <p className="text-[#6B5454]">
                      {p.subcategory} • {formatINR(p.price)} • Stock: {p.stock}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setProducts((prev) =>
                        prev.map((x) => (x.id === p.id ? { ...x, visible: !x.visible } : x))
                      )
                    }
                    title={p.visible ? 'Hide' : 'Show'}
                    className="rounded-lg border border-[#E6D8C3] p-2 text-[#3E0A16]"
                  >
                    {p.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-[#8C7575]" />}
                  </button>
                  <button
                    onClick={() => {
                      setEditingId(p.id);
                      setPName(p.name);
                      setPCat(p.category);
                      setPSub(p.subcategory);
                      setPPrice(p.price);
                      setPMrp(p.mrp);
                      setPFabric(p.fabric);
                      setPOccasion(p.occasion);
                      setPStock(p.stock);
                      setPDesc(p.description);
                      setPImages(p.images.join(', '));
                      setPCols(p.collections);
                      setPFeatured(p.featured);
                    }}
                    className="rounded-lg bg-[#FBF6EE] px-3 py-1.5 font-semibold text-[#3E0A16]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setProducts((prev) => prev.filter((x) => x.id !== p.id))}
                    className="rounded-lg p-2 text-[#B4235E] hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES */}
      {tab === 'categories' && (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCatName.trim()) return;
              const item: CategoryItem = {
                id: `cat-${Date.now()}`,
                name: newCatName.trim(),
                slug: newCatName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                group: newCatGroup,
                image:
                  newCatImg ||
                  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80',
                description: 'Curated boutique collection.',
                order: categories.length + 1,
              };
              setCategories((prev) => [...prev, item]);
              setNewCatName('');
              setNewCatImg('');
              showToast('Category added');
            }}
            className="flex flex-wrap gap-3 rounded-2xl border border-[#E6D8C3] bg-white p-4 text-xs"
          >
            <input
              required
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New Category Name"
              className="flex-1 rounded-lg border border-[#D8C7B0] px-3 py-2"
            />
            <select
              value={newCatGroup}
              onChange={(e) => setNewCatGroup(e.target.value as typeof newCatGroup)}
              className="rounded-lg border border-[#D8C7B0] px-3 py-2"
            >
              <option value="sarees">Sarees</option>
              <option value="dresses">Dresses</option>
              <option value="more">More Collections</option>
            </select>
            <input
              value={newCatImg}
              onChange={(e) => setNewCatImg(e.target.value)}
              placeholder="Image URL"
              className="flex-1 rounded-lg border border-[#D8C7B0] px-3 py-2"
            />
            <button className="inline-flex items-center gap-1 rounded-lg bg-[#3E0A16] px-4 py-2 font-semibold text-[#F2C94C]">
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-[#E6D8C3] bg-white p-3 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <img src={c.image} alt={c.name} className="h-10 w-10 rounded-full object-cover" />
                  <div>
                    <input
                      value={c.name}
                      onChange={(e) =>
                        setCategories((prev) =>
                          prev.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x))
                        )
                      }
                      className="font-bold text-[#3E0A16] bg-transparent border-b border-transparent focus:border-[#D4AF37] focus:outline-none"
                    />
                    <p className="text-[10px] uppercase text-[#B4235E]">{c.group}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => moveCategory(c.id, -1)} className="p-1 hover:bg-[#FBF6EE]">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => moveCategory(c.id, 1)} className="p-1 hover:bg-[#FBF6EE]">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setCategories((prev) => prev.filter((x) => x.id !== c.id))}
                    className="p-1 text-[#B4235E]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: HOMEPAGE MANAGER */}
      {tab === 'homepage' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2 text-xs">
          <div className="space-y-4 rounded-2xl border border-[#E6D8C3] bg-white p-5">
            <h2 className="font-display text-xl font-bold text-[#3E0A16]">
              Marquee, Countdown &amp; Store Map
            </h2>
            <label className="block font-semibold">Announcement Marquee Text</label>
            <textarea
              rows={2}
              value={homepage.marqueeText}
              onChange={(e) => setHomepage({ ...homepage, marqueeText: e.target.value })}
              className="w-full rounded-lg border border-[#D8C7B0] p-2.5"
            />
            <label className="block font-semibold">Festival Countdown Target (ISO Date)</label>
            <input
              type="datetime-local"
              value={homepage.festivalCountdownTarget.slice(0, 16)}
              onChange={(e) =>
                setHomepage({
                  ...homepage,
                  festivalCountdownTarget: new Date(e.target.value).toISOString(),
                })
              }
              className="w-full rounded-lg border border-[#D8C7B0] p-2.5"
            />
            <label className="block font-semibold">Hero Slide 1 Headline</label>
            <input
              value={homepage.heroSlides[0]?.title || ''}
              onChange={(e) => {
                const slides = [...homepage.heroSlides];
                if (slides[0]) slides[0] = { ...slides[0], title: e.target.value };
                setHomepage({ ...homepage, heroSlides: slides });
              }}
              className="w-full rounded-lg border border-[#D8C7B0] p-2.5"
            />
            <label className="block font-semibold">Store Address</label>
            <input
              value={homepage.storeAddress}
              onChange={(e) => setHomepage({ ...homepage, storeAddress: e.target.value })}
              className="w-full rounded-lg border border-[#D8C7B0] p-2.5"
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-[#E6D8C3] bg-white p-5">
            <h2 className="font-display text-xl font-bold text-[#3E0A16]">
              Section Order &amp; Visibility
            </h2>
            {homepage.sectionOrder.map((secId) => {
              const hidden = homepage.hiddenSections.includes(secId);
              return (
                <div
                  key={secId}
                  className="flex items-center justify-between rounded-xl border border-[#E6D8C3] px-3 py-2"
                >
                  <span className="font-semibold capitalize text-[#3E0A16]">
                    {secId.replace(/-/g, ' ')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => moveSection(secId, -1)} className="p-1">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => moveSection(secId, 1)} className="p-1">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        setHomepage((prev) => ({
                          ...prev,
                          hiddenSections: hidden
                            ? prev.hiddenSections.filter((s) => s !== secId)
                            : [...prev.hiddenSections, secId],
                        }))
                      }
                      className={`rounded px-2 py-1 text-[10px] font-semibold ${
                        hidden ? 'bg-gray-200 text-gray-600' : 'bg-[#3E0A16] text-[#F2C94C]'
                      }`}
                    >
                      {hidden ? 'Hidden' : 'Visible'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ORDERS */}
      {tab === 'orders' && (
        <div className="mt-6 space-y-4">
          <div className="flex justify-end">
            <button
              onClick={exportOrdersCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3E0A16] px-4 py-2 text-xs font-semibold text-[#F2C94C]"
            >
              <Download className="h-3.5 w-3.5" /> Export Orders CSV
            </button>
          </div>
          {orders.map((o) => (
            <div
              key={o.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6D8C3] bg-white p-4 text-xs"
            >
              <div>
                <p className="font-bold text-[#3E0A16]">
                  {o.id} — {o.customerName} (+91 {o.phone})
                </p>
                <p className="text-[#6B5454]">
                  {o.address}, {o.city}, {o.state} - {o.pincode}
                </p>
                <p className="mt-1 font-semibold text-[#B4235E]">
                  {formatINR(o.total)} • {o.paymentMethod.toUpperCase()} ({o.paymentStatus}) • Email:{' '}
                  {o.emailDispatched ? 'Sent' : 'Logged'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={o.status}
                  onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                  className="rounded-lg border border-[#D8C7B0] px-3 py-1.5 font-semibold text-[#3E0A16]"
                >
                  {['pending', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'].map(
                    (st) => (
                      <option key={st} value={st}>
                        {st.toUpperCase()}
                      </option>
                    )
                  )}
                </select>
                <button
                  onClick={() => setInvoiceOrder(o)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#3E0A16] px-3 py-1.5 font-semibold text-[#3E0A16]"
                >
                  <Printer className="h-3.5 w-3.5" /> Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: CUSTOMERS & COUPONS */}
      {tab === 'coupons' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-2 text-xs">
          <div className="space-y-4 rounded-2xl border border-[#E6D8C3] bg-white p-5">
            <h2 className="font-display text-xl font-bold text-[#3E0A16]">Coupons</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCouponCode.trim()) return;
                setCoupons((prev) => [
                  ...prev,
                  {
                    code: newCouponCode.trim().toUpperCase(),
                    discountPercent: Number(newCouponPct),
                    minOrder: Number(newCouponMin),
                    active: true,
                    description: `${newCouponPct}% off`,
                  },
                ]);
                setNewCouponCode('');
                showToast('Coupon created');
              }}
              className="grid grid-cols-4 gap-2"
            >
              <input
                required
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value)}
                placeholder="CODE"
                className="rounded-lg border border-[#D8C7B0] px-2.5 py-2 uppercase"
              />
              <input
                type="number"
                value={newCouponPct}
                onChange={(e) => setNewCouponPct(Number(e.target.value))}
                placeholder="% Off"
                className="rounded-lg border border-[#D8C7B0] px-2.5 py-2"
              />
              <input
                type="number"
                value={newCouponMin}
                onChange={(e) => setNewCouponMin(Number(e.target.value))}
                placeholder="Min ₹"
                className="rounded-lg border border-[#D8C7B0] px-2.5 py-2"
              />
              <button className="rounded-lg bg-[#3E0A16] font-semibold text-[#F2C94C]">Add</button>
            </form>
            {coupons.map((c) => (
              <div
                key={c.code}
                className="flex items-center justify-between rounded-xl border border-[#E6D8C3] p-3"
              >
                <div>
                  <p className="font-bold text-[#3E0A16]">{c.code}</p>
                  <p className="text-[#6B5454]">
                    {c.discountPercent}% OFF • Min {formatINR(c.minOrder)}
                  </p>
                </div>
                <button
                  onClick={() =>
                    setCoupons((prev) =>
                      prev.map((x) => (x.code === c.code ? { ...x, active: !x.active } : x))
                    )
                  }
                  className={`rounded-full px-3 py-1 font-semibold ${
                    c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {c.active ? 'Active' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-2xl border border-[#E6D8C3] bg-white p-5">
            <h2 className="font-display text-xl font-bold text-[#3E0A16]">
              Customers ({uniqueCustomers.length})
            </h2>
            {uniqueCustomers.map((c) => (
              <div key={c.phone} className="rounded-xl border border-[#E6D8C3] p-3">
                <p className="font-bold text-[#3E0A16]">{c.name}</p>
                <p className="text-[#6B5454]">
                  +91 {c.phone} • {c.city} • {c.orders} order(s) • {formatINR(c.spent)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: SITE SETTINGS & POLICIES */}
      {tab === 'settings' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2 text-xs">
          <div className="space-y-3 rounded-2xl border border-[#E6D8C3] bg-white p-5">
            <h2 className="font-display text-xl font-bold text-[#3E0A16]">
              Brand, Contact &amp; Payment Toggles
            </h2>
            <input
              value={settings.brandName}
              onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
              placeholder="Brand Name"
              className="w-full rounded-lg border border-[#D8C7B0] px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                placeholder="Phone"
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              />
              <input
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                placeholder="Order Notification Email"
                className="rounded-lg border border-[#D8C7B0] px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                Free Shipping Above (₹)
                <input
                  type="number"
                  value={settings.freeShippingThreshold}
                  onChange={(e) =>
                    setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#D8C7B0] px-3 py-2"
                />
              </label>
              <label className="block">
                Flat Shipping (₹)
                <input
                  type="number"
                  value={settings.flatShippingCharge}
                  onChange={(e) =>
                    setSettings({ ...settings, flatShippingCharge: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#D8C7B0] px-3 py-2"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              {(
                [
                  ['codEnabled', 'Cash on Delivery (COD)'],
                  ['upiEnabled', 'UPI Payments'],
                  ['cardEnabled', 'Cards (Razorpay)'],
                  ['netbankingEnabled', 'Net Banking'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={settings[key]}
                    onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-[#E6D8C3] bg-white p-5">
            <h2 className="font-display text-xl font-bold text-[#3E0A16]">Policy Text Editor</h2>
            <label className="block font-semibold">Return Policy (one bullet per line)</label>
            <textarea
              rows={4}
              value={settings.policies.returnPolicy.join('\n')}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  policies: { ...settings.policies, returnPolicy: e.target.value.split('\n') },
                })
              }
              className="w-full rounded-lg border border-[#D8C7B0] p-2.5"
            />
            <label className="block font-semibold">Exchange Policy (one bullet per line)</label>
            <textarea
              rows={4}
              value={settings.policies.exchangePolicy.join('\n')}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  policies: { ...settings.policies, exchangePolicy: e.target.value.split('\n') },
                })
              }
              className="w-full rounded-lg border border-[#D8C7B0] p-2.5"
            />
          </div>
        </div>
      )}

      {/* Printable Invoice Modal */}
      {invoiceOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setInvoiceOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white p-6 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#3E0A16]">
                  MAHI Sarees and Dresses
                </h3>
                <p className="text-[#6B5454]">Brodipet 5th line, Guntur • +91 {settings.phone}</p>
              </div>
              <span className="font-bold">{invoiceOrder.id}</span>
            </div>
            <div className="mt-3 space-y-1">
              <p><strong>Billed To:</strong> {invoiceOrder.customerName} (+91 {invoiceOrder.phone})</p>
              <p>{invoiceOrder.address}, {invoiceOrder.city}, {invoiceOrder.state} - {invoiceOrder.pincode}</p>
            </div>
            <table className="mt-4 w-full border-collapse border-t border-b">
              <thead>
                <tr className="text-left">
                  <th className="py-2">Item</th>
                  <th className="py-2">Qty</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoiceOrder.items.map((it, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="py-2">{it.name} ({it.color})</td>
                    <td className="py-2">{it.quantity}</td>
                    <td className="py-2 text-right">{formatINR(it.price * it.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 text-right font-bold text-sm text-[#3E0A16]">
              Total: {formatINR(invoiceOrder.total)}
            </div>
            <div className="mt-5 flex justify-end gap-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="rounded-lg bg-[#3E0A16] px-4 py-2 font-semibold text-[#F2C94C]"
              >
                Print Invoice
              </button>
              <button
                onClick={() => setInvoiceOrder(null)}
                className="rounded-lg border px-4 py-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

import {Search, SlidersHorizontal, X} from 'lucide-react';
import {useMemo} from 'react';
import type {Category, Product, ProductSortOption} from '../types.ts';
import {getDiscountPercent, getEffectivePrice} from '../utils/format.ts';
import {ProductCard} from './ProductCard.tsx';

interface CatalogSectionProps {
  products: Product[];
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortBy: ProductSortOption;
  onSortChange: (value: ProductSortOption) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  title?: string;
  subtitle?: string;
}

export function CatalogSection({
  products,
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
  title = 'Katalog Produk Lengkap',
  subtitle = 'Pilih dari 50+ produk frozen food berkualitas. Harga simulasi awal dalam Rupiah dan dapat diperbarui kapan saja oleh admin.',
}: CatalogSectionProps) {
  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.slug, c.name));
    return map;
  }, [categories]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let list = activeProducts.filter((p) => {
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) {
        return false;
      }
      if (sortBy === 'promo' && getDiscountPercent(p.price, p.promoPrice) <= 0) {
        return false;
      }
      if (sortBy === 'newest' && !p.isNew) {
        return false;
      }
      if (sortBy === 'bestseller' && !p.isBestseller) {
        return false;
      }
      if (!q) return true;

      const catName = (categoryMap.get(p.categorySlug) || '').toLowerCase();
      const effectivePrice = String(getEffectivePrice(p));
      const numericQuery = q.replace(/\D/g, '');
      const priceMatch = numericQuery.length >= 3 && effectivePrice.includes(numericQuery);

      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        catName.includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.weight.toLowerCase().includes(q) ||
        priceMatch
      );
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    return list;
  }, [activeProducts, selectedCategory, searchQuery, sortBy, categoryMap]);

  const sortOptions: Array<{value: ProductSortOption; label: string}> = [
    {value: 'all', label: 'Semua Produk'},
    {value: 'price_asc', label: 'Harga Termurah'},
    {value: 'price_desc', label: 'Harga Tertinggi'},
    {value: 'promo', label: 'Produk Promo'},
    {value: 'newest', label: 'Produk Terbaru'},
    {value: 'bestseller', label: 'Produk Terlaris'},
  ];

  const countByCategory = (slug: string) =>
    activeProducts.filter((p) => p.categorySlug === slug).length;

  return (
    <section id="katalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-[#E53935] mb-1">
            Pilihan Terbaik untuk Keluarga & Usaha
          </p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#102B46] text-balance">
            {title}
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">{subtitle}</p>
        </div>
        <p className="text-xs text-slate-500 tabular-nums shrink-0">
          Menampilkan <strong className="text-[#102B46]">{filteredProducts.length}</strong> dari{' '}
          {activeProducts.length} produk
        </p>
      </div>

      {/* Search and filter toolbar */}
      <div className="bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/90 shadow-sm p-4 mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search input */}
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-[#1B4A78]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari nugget, sosis, kentang, donat, beef slice, merek (Kanzler, Champ...), atau harga..."
              aria-label="Cari produk frozen food"
              className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#F4F7FB] border border-slate-200 text-sm text-[#102B46] placeholder:text-slate-400 focus:bg-white focus:border-[#1B4A78] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus kata kunci pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#102B46]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort select */}
          <div className="md:col-span-4 relative flex items-center">
            <SlidersHorizontal className="w-4 h-4 text-[#1B4A78]/80 absolute left-3.5 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as ProductSortOption)}
              aria-label="Urutkan atau filter produk"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F4F7FB] border border-slate-200 text-sm font-medium text-[#102B46] focus:bg-white focus:border-[#1B4A78] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/25"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interactive category navigation tabs */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
          role="tablist"
          aria-label="Kategori produk"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => onSelectCategory('all')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-r from-[#102B46] via-[#1B4A78] to-[#102B46] text-white shadow-sm'
                : 'bg-[#F4F7FB] text-slate-700 hover:bg-[#FEF3C7]/70 hover:text-[#102B46]'
            }`}
          >
            Semua ({activeProducts.length})
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.slug)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#102B46] via-[#1B4A78] to-[#102B46] text-white shadow-sm'
                    : 'bg-[#F4F7FB] text-slate-700 hover:bg-[#FEF3C7]/70 hover:text-[#102B46]'
                }`}
              >
                {cat.name} ({countByCategory(cat.slug)})
              </button>
            );
          })}
        </div>
      </div>

      {/* Product grid (2 cols on smartphone, 3 on md/lg, 4 on xl) */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={categoryMap.get(product.categorySlug) || product.categorySlug}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <p className="font-display font-bold text-lg text-[#102B46] mb-1">
            Produk tidak ditemukan
          </p>
          <p className="text-sm text-slate-500 mb-5">
            Tidak ada produk yang cocok dengan pencarian atau filter Anda saat ini.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onSelectCategory('all');
              onSortChange('all');
            }}
            className="px-5 py-2.5 rounded-lg bg-[#102B46] text-white text-sm font-semibold hover:bg-[#1B3D60] transition-colors"
          >
            Tampilkan Semua Produk
          </button>
        </div>
      )}
    </section>
  );
}

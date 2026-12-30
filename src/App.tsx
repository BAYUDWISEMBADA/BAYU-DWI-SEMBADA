import {useEffect, useMemo, useState} from 'react';
import {Check} from 'lucide-react';
import {AdminDashboard} from './components/AdminDashboard.tsx';
import {CartDrawer} from './components/CartDrawer.tsx';
import {CatalogSection} from './components/CatalogSection.tsx';
import {ChatAssistant} from './components/ChatAssistant.tsx';
import {CheckoutPage} from './components/CheckoutPage.tsx';
import {Footer} from './components/Footer.tsx';
import {Header} from './components/Header.tsx';
import {HeroSection} from './components/HeroSection.tsx';
import {AboutPage, ContactPage, OrderGuidePage} from './components/InfoPages.tsx';
import {ProductDetailModal} from './components/ProductDetailModal.tsx';
import {PromoSection} from './components/PromoSection.tsx';
import {storeRepository} from './services/storeRepository.ts';
import type {
  BundlePackage,
  CartItem,
  Category,
  OrderRecord,
  PageView,
  Product,
  ProductSortOption,
  StoreSettings,
} from './types.ts';
import {getEffectivePrice} from './utils/format.ts';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => storeRepository.getProducts());
  const [categories, setCategories] = useState<Category[]>(() => storeRepository.getCategories());
  const [bundles, setBundles] = useState<BundlePackage[]>(() => storeRepository.getBundles());
  const [settings, setSettings] = useState<StoreSettings>(() => storeRepository.getSettings());
  const [cart, setCart] = useState<CartItem[]>(() => storeRepository.getCart());
  const [orders, setOrders] = useState<OrderRecord[]>(() => storeRepository.getOrders());

  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<ProductSortOption>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync cart to LocalStorage
  useEffect(() => {
    storeRepository.saveCart(cart);
  }, [cart]);

  // Dynamic SEO document title per view
  useEffect(() => {
    const titles: Record<PageView, string> = {
      home: `${settings.storeName} – ${settings.slogan}`,
      products: `Katalog 50+ Produk – ${settings.storeName}`,
      promo: `Promo & Paket Bundling – ${settings.storeName}`,
      about: `Tentang Kami – ${settings.storeName}`,
      guide: `Cara Pemesanan – ${settings.storeName}`,
      contact: `Kontak Resmi – ${settings.storeName}`,
      checkout: `Checkout WhatsApp – ${settings.storeName}`,
      admin: `Dashboard Admin – ${settings.storeName}`,
    };
    document.title = titles[currentPage] || settings.storeName;
  }, [currentPage, settings.storeName, settings.slogan]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2400);
  };

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.slug, c.name));
    return map;
  }, [categories]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const navigate = (page: PageView, categorySlug?: string) => {
    setCurrentPage(page);
    if (categorySlug) {
      setSelectedCategory(categorySlug);
    } else if (page === 'products' && currentPage !== 'products') {
      // keep existing category or reset if desired
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleAddProductToCart = (product: Product, qty = 1, openCartAfter = false) => {
    if (product.stock <= 0) return;
    const effective = getEffectivePrice(product);
    const catName = categoryNameMap.get(product.categorySlug) || product.categorySlug;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + qty);
        return prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: nextQty,
                unitPrice: effective,
                originalPrice: product.price,
                maxStock: product.stock,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          kind: 'product',
          name: product.name,
          categoryLabel: catName,
          weightOrSummary: product.weight,
          unitPrice: effective,
          originalPrice: product.price,
          imageUrl: product.imageUrl,
          cropStyle: product.cropStyle,
          quantity: Math.min(product.stock, qty),
          maxStock: product.stock,
        },
      ];
    });

    if (openCartAfter) {
      setCurrentPage('checkout');
      window.scrollTo({top: 0, behavior: 'smooth'});
    } else {
      showToast(`${product.name} ditambahkan ke keranjang`);
    }
  };

  const handleAddBundleToCart = (bundle: BundlePackage) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === bundle.id);
      if (existing) {
        return prev.map((item) =>
          item.id === bundle.id
            ? {...item, quantity: Math.min(50, item.quantity + 1)}
            : item
        );
      }
      return [
        ...prev,
        {
          id: bundle.id,
          kind: 'bundle',
          name: bundle.name,
          categoryLabel: 'Paket Bundling',
          weightOrSummary: `${bundle.itemsSummary.length} item`,
          unitPrice: bundle.promoPrice,
          originalPrice: bundle.originalPrice,
          imageUrl: bundle.imageUrl,
          cropStyle: bundle.cropStyle,
          quantity: 1,
          maxStock: 50,
        },
      ];
    });
    showToast(`${bundle.name} ditambahkan ke keranjang`);
    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          return {...item, quantity: Math.min(item.maxStock, next)};
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => setCart([]);

  const handleSubmitOrder = (order: OrderRecord) => {
    const nextOrders = [order, ...orders];
    setOrders(nextOrders);
    storeRepository.saveOrders(nextOrders);
    setCart([]);
  };

  const handleSaveProducts = (next: Product[]) => {
    setProducts(next);
    storeRepository.saveProducts(next);
  };

  const handleSaveCategories = (next: Category[]) => {
    setCategories(next);
    storeRepository.saveCategories(next);
  };

  const handleSaveBundles = (next: BundlePackage[]) => {
    setBundles(next);
    storeRepository.saveBundles(next);
  };

  const handleSaveOrders = (next: OrderRecord[]) => {
    setOrders(next);
    storeRepository.saveOrders(next);
  };

  const handleSaveSettings = (next: StoreSettings) => {
    setSettings(next);
    storeRepository.saveSettings(next);
  };

  const handleResetDefaults = () => {
    const defaults = storeRepository.resetCatalogToDefaults();
    setProducts(defaults.products);
    setCategories(defaults.categories);
    setBundles(defaults.bundles);
    setSettings(defaults.settings);
  };

  const activeProductCount = products.filter((p) => p.isActive).length;

  return (
    <div className="min-h-screen flex flex-col store-canvas-bg text-[#083358]">
      <Header
        currentPage={currentPage}
        onNavigate={navigate}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        settings={settings}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <>
            <HeroSection
              settings={settings}
              categories={categories}
              products={products}
              totalProductCount={activeProductCount}
              onShopNow={() => {
                const el = document.getElementById('katalog');
                if (el) {
                  el.scrollIntoView({behavior: 'smooth'});
                } else {
                  navigate('products');
                }
              }}
              onSelectCategory={(slug) => {
                setSelectedCategory(slug);
                const el = document.getElementById('katalog');
                if (el) {
                  el.scrollIntoView({behavior: 'smooth'});
                } else {
                  navigate('products', slug);
                }
              }}
              onSelectProduct={setSelectedProduct}
            />

            <CatalogSection
              products={products}
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onSelectProduct={setSelectedProduct}
              onAddToCart={(p) => handleAddProductToCart(p, 1, false)}
              onBuyNow={(p) => handleAddProductToCart(p, 1, true)}
            />

            <PromoSection
              bundles={bundles}
              products={products}
              settings={settings}
              compact
              onAddBundleToCart={handleAddBundleToCart}
              onViewAllPromos={() => navigate('promo')}
              onSelectProduct={setSelectedProduct}
            />
          </>
        )}

        {currentPage === 'products' && (
          <CatalogSection
            products={products}
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onSelectProduct={setSelectedProduct}
            onAddToCart={(p) => handleAddProductToCart(p, 1, false)}
            onBuyNow={(p) => handleAddProductToCart(p, 1, true)}
            title="Semua Produk RH FROZEN FOOD"
          />
        )}

        {currentPage === 'promo' && (
          <PromoSection
            bundles={bundles}
            products={products}
            settings={settings}
            onAddBundleToCart={handleAddBundleToCart}
            onViewAllPromos={() => navigate('promo')}
            onSelectProduct={setSelectedProduct}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage settings={settings} onShopNow={() => navigate('products')} />
        )}

        {currentPage === 'guide' && (
          <OrderGuidePage settings={settings} onShopNow={() => navigate('products')} />
        )}

        {currentPage === 'contact' && <ContactPage settings={settings} />}

        {currentPage === 'checkout' && (
          <CheckoutPage
            items={cart}
            settings={settings}
            onBackToCatalog={() => navigate('products')}
            onSubmitOrder={handleSubmitOrder}
          />
        )}

        {currentPage === 'admin' && (
          <AdminDashboard
            products={products}
            categories={categories}
            bundles={bundles}
            orders={orders}
            settings={settings}
            onSaveProducts={handleSaveProducts}
            onSaveCategories={handleSaveCategories}
            onSaveBundles={handleSaveBundles}
            onSaveOrders={handleSaveOrders}
            onSaveSettings={handleSaveSettings}
            onResetDefaults={handleResetDefaults}
            onExitAdmin={() => navigate('home')}
          />
        )}
      </main>

      {currentPage !== 'admin' && (
        <Footer
          settings={settings}
          categories={categories}
          onNavigate={navigate}
        />
      )}

      {/* Slide-over Cart */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onCheckout={() => {
          setIsCartOpen(false);
          navigate('checkout');
        }}
        onContinueShopping={() => navigate('products')}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        categoryName={
          selectedProduct
            ? categoryNameMap.get(selectedProduct.categorySlug) || selectedProduct.categorySlug
            : ''
        }
        settings={settings}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, q) => handleAddProductToCart(p, q, false)}
        onBuyNow={(p, q) => handleAddProductToCart(p, q, true)}
      />

      {/* RH Assistant Chatbot */}
      {currentPage !== 'admin' && (
        <ChatAssistant
          products={products}
          categories={categories}
          bundles={bundles}
          settings={settings}
          onNavigate={navigate}
        />
      )}

      {/* Toast notification */}
      {toast && (
        <div
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#062C4F] border border-[#38BDF8]/40 text-white text-xs sm:text-sm font-semibold shadow-lg animate-panel-enter whitespace-nowrap"
          role="status"
          aria-live="polite"
        >
          <Check className="w-4 h-4 text-[#7DD3FC]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

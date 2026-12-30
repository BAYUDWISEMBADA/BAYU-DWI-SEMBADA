import {
  INITIAL_BUNDLES,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/initialData.ts';
import type {BundlePackage, CartItem, Category, OrderRecord, Product, StoreSettings} from '../types.ts';

const KEYS = {
  products: 'rh_ff_products_v1',
  productsPhotoVersion: 'rh_ff_products_photo_ver',
  categories: 'rh_ff_categories_v1',
  bundles: 'rh_ff_bundles_v1',
  settings: 'rh_ff_settings_v1',
  cart: 'rh_ff_cart_v1',
  orders: 'rh_ff_orders_v1',
  adminPin: 'rh_ff_admin_local_pin_v1',
} as const;

const CURRENT_PHOTO_VERSION = '6';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Gagal menyimpan data lokal (${key}):`, err);
  }
}

/**
 * LocalStorage repository structured cleanly so it can later be replaced by
 * an online backend / database API without changing UI components.
 */
export const storeRepository = {
  getProducts(): Product[] {
    const loaded = readJson<Product[]>(KEYS.products, []);
    if (!Array.isArray(loaded) || loaded.length === 0) {
      localStorage.setItem(KEYS.productsPhotoVersion, CURRENT_PHOTO_VERSION);
      return INITIAL_PRODUCTS;
    }

    const photoVer = localStorage.getItem(KEYS.productsPhotoVersion);
    if (photoVer !== CURRENT_PHOTO_VERSION) {
      const defaultsById = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p]));
      const loadedIds = new Set(loaded.map((p) => p.id));
      const missingNewDefaults = INITIAL_PRODUCTS.filter((p) => !loadedIds.has(p.id));
      const updatedExisting = loaded.map((item) => {
        const isCustomUpload = item.imageUrl.startsWith('data:image/');
        const def = defaultsById.get(item.id);
        if (!isCustomUpload && def) {
          return {
            ...item,
            imageUrl: def.imageUrl,
            cropStyle: def.cropStyle,
          };
        }
        return item;
      });
      const migrated = [...missingNewDefaults, ...updatedExisting];
      writeJson(KEYS.products, migrated);
      localStorage.setItem(KEYS.productsPhotoVersion, CURRENT_PHOTO_VERSION);
      return migrated;
    }

    return loaded;
  },
  saveProducts(products: Product[]): void {
    writeJson(KEYS.products, products);
    localStorage.setItem(KEYS.productsPhotoVersion, CURRENT_PHOTO_VERSION);
  },

  getCategories(): Category[] {
    const loaded = readJson<Category[]>(KEYS.categories, []);
    if (!Array.isArray(loaded) || loaded.length === 0) {
      return INITIAL_CATEGORIES;
    }
    const existingSlugs = new Set(loaded.map((c) => c.slug));
    const missing = INITIAL_CATEGORIES.filter((c) => !existingSlugs.has(c.slug));
    if (missing.length > 0) {
      const merged = [...loaded, ...missing];
      writeJson(KEYS.categories, merged);
      return merged;
    }
    return loaded;
  },
  saveCategories(categories: Category[]): void {
    writeJson(KEYS.categories, categories);
  },

  getBundles(): BundlePackage[] {
    const loaded = readJson<BundlePackage[]>(KEYS.bundles, []);
    if (!Array.isArray(loaded) || loaded.length === 0) {
      return INITIAL_BUNDLES;
    }
    return loaded;
  },
  saveBundles(bundles: BundlePackage[]): void {
    writeJson(KEYS.bundles, bundles);
  },

  getSettings(): StoreSettings {
    const loaded = readJson<Partial<StoreSettings>>(KEYS.settings, {});
    const isOldGeneratedLogo =
      !loaded.logoUrl || loaded.logoUrl.includes('rh_frozen_logo_1798118491874.jpg');
    return {
      ...INITIAL_SETTINGS,
      ...loaded,
      logoUrl: isOldGeneratedLogo ? INITIAL_SETTINGS.logoUrl : loaded.logoUrl!,
      shopeeUrl: loaded.shopeeUrl || INITIAL_SETTINGS.shopeeUrl,
      whatsappNumber: loaded.whatsappNumber || INITIAL_SETTINGS.whatsappNumber,
      qrisNmid: loaded.qrisNmid || INITIAL_SETTINGS.qrisNmid,
      bankBcaAccount: loaded.bankBcaAccount || INITIAL_SETTINGS.bankBcaAccount,
      bankBniAccount: loaded.bankBniAccount || INITIAL_SETTINGS.bankBniAccount,
      paymentDeadlineText: loaded.paymentDeadlineText || INITIAL_SETTINGS.paymentDeadlineText,
    };
  },
  saveSettings(settings: StoreSettings): void {
    writeJson(KEYS.settings, settings);
  },

  getCart(): CartItem[] {
    const loaded = readJson<CartItem[]>(KEYS.cart, []);
    return Array.isArray(loaded) ? loaded : [];
  },
  saveCart(cart: CartItem[]): void {
    writeJson(KEYS.cart, cart);
  },

  getOrders(): OrderRecord[] {
    const loaded = readJson<OrderRecord[]>(KEYS.orders, []);
    return Array.isArray(loaded) ? loaded : [];
  },
  saveOrders(orders: OrderRecord[]): void {
    writeJson(KEYS.orders, orders);
  },

  getLocalAdminPasscode(): string {
    return localStorage.getItem(KEYS.adminPin) || 'rhadmin2026';
  },
  saveLocalAdminPasscode(passcode: string): void {
    localStorage.setItem(KEYS.adminPin, passcode.trim());
  },

  resetCatalogToDefaults(): {
    products: Product[];
    categories: Category[];
    bundles: BundlePackage[];
    settings: StoreSettings;
  } {
    this.saveProducts(INITIAL_PRODUCTS);
    this.saveCategories(INITIAL_CATEGORIES);
    this.saveBundles(INITIAL_BUNDLES);
    this.saveSettings(INITIAL_SETTINGS);
    return {
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      bundles: INITIAL_BUNDLES,
      settings: INITIAL_SETTINGS,
    };
  },
};

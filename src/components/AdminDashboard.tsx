import {useMemo, useState} from 'react';
import {
  AlertCircle,
  Download,
  ExternalLink,
  ImagePlus,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {ASSET_IMAGES} from '../data/initialData.ts';
import {storeRepository} from '../services/storeRepository.ts';
import type {
  BundlePackage,
  Category,
  OrderRecord,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types.ts';
import {
  buildWhatsappUrl,
  formatRupiah,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/format.ts';
import {ProductImage} from './ProductImage.tsx';

interface AdminDashboardProps {
  products: Product[];
  categories: Category[];
  bundles: BundlePackage[];
  orders: OrderRecord[];
  settings: StoreSettings;
  onSaveProducts: (next: Product[]) => void;
  onSaveCategories: (next: Category[]) => void;
  onSaveBundles: (next: BundlePackage[]) => void;
  onSaveOrders: (next: OrderRecord[]) => void;
  onSaveSettings: (next: StoreSettings) => void;
  onResetDefaults: () => void;
  onExitAdmin: () => void;
}

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'settings';

const EMPTY_PRODUCT_FORM = {
  name: '',
  brand: 'RH Pilihan',
  categorySlug: 'nugget',
  weight: '500 g',
  price: 35000,
  promoPrice: '',
  stock: 20,
  description: '',
  storageTips: 'Simpan beku pada suhu -18°C.',
  imageUrl: ASSET_IMAGES.nugget as string,
  isActive: true,
  isBestseller: false,
  isNew: true,
};

function readFileAsDataUrl(file: File, maxBytes = 650 * 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (JPG, PNG, atau WebP).'));
      return;
    }
    if (file.size > maxBytes) {
      reject(new Error('Ukuran gambar terlalu besar untuk penyimpanan lokal (maks 650 KB).'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

export function AdminDashboard({
  products,
  categories,
  bundles,
  orders,
  settings,
  onSaveProducts,
  onSaveCategories,
  onSaveBundles,
  onSaveOrders,
  onSaveSettings,
  onResetDefaults,
  onExitAdmin,
}: AdminDashboardProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState<AdminTab>('overview');

  // Product editor state
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [formMsg, setFormMsg] = useState('');
  const [bulkMsg, setBulkMsg] = useState('');

  // Category editor state
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [newPasscode, setNewPasscode] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = storeRepository.getLocalAdminPasscode();
    if (passcodeInput.trim() === expected) {
      setUnlocked(true);
      setAuthError('');
      setPasscodeInput('');
    } else {
      setAuthError(`Kode akses demo tidak sesuai. Kode default lokal: ${expected}`);
    }
  };

  // KPI calculations
  const kpis = useMemo(() => {
    const activeCount = products.filter((p) => p.isActive).length;
    const promoCount = products.filter(
      (p) => p.isActive && getDiscountPercent(p.price, p.promoPrice) > 0
    ).length;
    const validOrders = orders.filter((o) => o.status !== 'Dibatalkan');
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);

    const salesCount = new Map<string, {name: string; qty: number; revenue: number}>();
    validOrders.forEach((o) => {
      o.items.forEach((item) => {
        const cur = salesCount.get(item.id) || {name: item.name, qty: 0, revenue: 0};
        cur.qty += item.quantity;
        cur.revenue += item.quantity * item.unitPrice;
        salesCount.set(item.id, cur);
      });
    });

    const topOrdered = Array.from(salesCount.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    const fallbackBest = products
      .filter((p) => p.isBestseller)
      .slice(0, 5)
      .map((p) => ({name: p.name, qty: 0, revenue: 0}));

    return {
      activeCount,
      promoCount,
      orderCount: orders.length,
      totalRevenue,
      topProducts: topOrdered.length > 0 ? topOrdered : fallbackBest,
      hasRealOrderStats: topOrdered.length > 0,
    };
  }, [products, orders]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categorySlug.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openAddProduct = () => {
    setEditingId(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      categorySlug: categories[0]?.slug || 'nugget',
      imageUrl: categories[0]?.imageUrl || ASSET_IMAGES.nugget,
    });
    setFormMsg('');
    setShowProductForm(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingId(p.id);
    setProductForm({
      name: p.name,
      brand: p.brand,
      categorySlug: p.categorySlug,
      weight: p.weight,
      price: p.price,
      promoPrice: p.promoPrice ? String(p.promoPrice) : '',
      stock: p.stock,
      description: p.description,
      storageTips: p.storageTips,
      imageUrl: p.imageUrl,
      isActive: p.isActive,
      isBestseller: p.isBestseller,
      isNew: p.isNew,
    });
    setFormMsg('');
    setShowProductForm(true);
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setProductForm((prev) => ({...prev, imageUrl: dataUrl}));
      setFormMsg('');
    } catch (err) {
      setFormMsg(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    }
  };

  const handleSaveProductForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      setFormMsg('Nama produk wajib diisi.');
      return;
    }
    const price = Math.max(0, Math.round(Number(productForm.price) || 0));
    const parsedPromo = productForm.promoPrice.trim()
      ? Math.max(0, Math.round(Number(productForm.promoPrice) || 0))
      : null;
    const promoPrice = parsedPromo && parsedPromo > 0 && parsedPromo < price ? parsedPromo : null;
    const stock = Math.max(0, Math.round(Number(productForm.stock) || 0));

    if (editingId) {
      const next = products.map((p) =>
        p.id === editingId
          ? {
              ...p,
              name: productForm.name.trim(),
              brand: productForm.brand.trim() || 'RH Pilihan',
              categorySlug: productForm.categorySlug,
              weight: productForm.weight.trim() || '500 g',
              price,
              promoPrice,
              stock,
              description: productForm.description.trim() || p.description,
              storageTips: productForm.storageTips.trim() || p.storageTips,
              imageUrl: productForm.imageUrl || p.imageUrl,
              isActive: productForm.isActive,
              isBestseller: productForm.isBestseller,
              isNew: productForm.isNew,
            }
          : p
      );
      onSaveProducts(next);
    } else {
      const newProd: Product = {
        id: `prd-${Date.now()}`,
        sku: `RH-NEW-${String(products.length + 1).padStart(3, '0')}`,
        name: productForm.name.trim(),
        brand: productForm.brand.trim() || 'RH Pilihan',
        categorySlug: productForm.categorySlug,
        weight: productForm.weight.trim() || '500 g',
        price,
        promoPrice,
        stock,
        description:
          productForm.description.trim() ||
          `${productForm.name.trim()} berkualitas untuk kebutuhan keluarga dan usaha kuliner.`,
        storageTips: productForm.storageTips.trim() || 'Simpan beku pada suhu -18°C.',
        imageUrl: productForm.imageUrl || ASSET_IMAGES.nugget,
        isActive: productForm.isActive,
        isBestseller: productForm.isBestseller,
        isNew: productForm.isNew,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onSaveProducts([newProd, ...products]);
    }
    setShowProductForm(false);
    setEditingId(null);
  };

  const handleDeleteProduct = (id: string) => {
    onSaveProducts(products.filter((p) => p.id !== id));
  };

  const handleToggleProductActive = (id: string) => {
    onSaveProducts(
      products.map((p) => (p.id === id ? {...p, isActive: !p.isActive} : p))
    );
  };

  const handleInlineProductUpdate = (
    id: string,
    field: 'price' | 'promoPrice' | 'stock',
    rawValue: string
  ) => {
    const trimmed = rawValue.trim();
    const numeric = trimmed === '' ? 0 : Math.max(0, Math.round(Number(trimmed) || 0));
    onSaveProducts(
      products.map((p) => {
        if (p.id !== id) return p;
        if (field === 'price') {
          const safePromo = p.promoPrice && p.promoPrice < numeric ? p.promoPrice : null;
          return {...p, price: numeric, promoPrice: safePromo};
        }
        if (field === 'promoPrice') {
          const promoVal = trimmed !== '' && numeric > 0 && numeric < p.price ? numeric : null;
          return {...p, promoPrice: promoVal};
        }
        return {...p, stock: numeric};
      })
    );
  };

  const handleExportCsv = () => {
    const header = [
      'SKU',
      'Nama Produk',
      'Berat',
      'Harga Normal',
      'Harga Promo',
      'Stok',
      'Kategori',
      'Merek',
      'Deskripsi',
      'URL Gambar',
    ];
    const escapeCell = (val: string | number) => {
      const s = String(val);
      return s.includes(',') || s.includes(';') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const rows = products.map((p) =>
      [
        p.sku,
        p.name,
        p.weight,
        p.price,
        p.promoPrice ?? '',
        p.stock,
        p.categorySlug,
        p.brand,
        p.description,
        p.imageUrl,
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'katalog-produk-rh-frozen-food.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBulkMsg(
      'File CSV katalog berhasil diunduh. Anda bisa ubah harga/stok atau tambah baris produk baru di bawahnya, lalu klik Impor CSV Produk.'
    );
  };

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = (await file.text()).replace(/^\uFEFF/, '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        setBulkMsg('File CSV kosong atau tidak memiliki baris data.');
        return;
      }

      const headerSample = lines[0];
      const semicolonCount = (headerSample.match(/;/g) || []).length;
      const commaCount = (headerSample.match(/,/g) || []).length;
      const delimiter = semicolonCount > commaCount ? ';' : ',';

      const parseLine = (line: string): string[] => {
        const result: string[] = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i += 1) {
          const ch = line[i];
          if (ch === '"' && line[i + 1] === '"' && inQuotes) {
            cur += '"';
            i += 1;
          } else if (ch === '"') {
            inQuotes = !inQuotes;
          } else if (ch === delimiter && !inQuotes) {
            result.push(cur.trim());
            cur = '';
          } else {
            cur += ch;
          }
        }
        result.push(cur.trim());
        return result;
      };

      const isSafeImageUrl = (raw: string): boolean => {
        if (!raw) return false;
        if (raw.startsWith('/') && !raw.startsWith('//')) return true;
        try {
          const parsed = new URL(raw);
          return parsed.protocol === 'https:' || parsed.protocol === 'http:';
        } catch {
          return false;
        }
      };

      const resolveCategorySlug = (rawCat: string, prodName: string): string => {
        const cleaned = rawCat.trim().toLowerCase();
        if (cleaned) {
          const exact = categories.find(
            (c) => c.slug.toLowerCase() === cleaned || c.name.toLowerCase() === cleaned
          );
          if (exact) return exact.slug;
        }
        const hay = `${cleaned} ${prodName.toLowerCase()}`;
        if (hay.includes('nugget') || hay.includes('naget') || hay.includes('karage') || hay.includes('katsu')) {
          return categories.some((c) => c.slug === 'nugget') ? 'nugget' : categories[0]?.slug || 'nugget';
        }
        if (hay.includes('sosis') && !hay.includes('sosis solo')) {
          return categories.some((c) => c.slug === 'sosis') ? 'sosis' : categories[0]?.slug || 'sosis';
        }
        if (hay.includes('kentang') || hay.includes('fries') || hay.includes('shoestring') || hay.includes('crinkle')) {
          return categories.some((c) => c.slug === 'kentang') ? 'kentang' : categories[0]?.slug || 'kentang';
        }
        if (hay.includes('donat') || hay.includes('donut') || hay.includes('bomboloni')) {
          return categories.some((c) => c.slug === 'donat') ? 'donat' : categories[0]?.slug || 'donat';
        }
        if (hay.includes('daging') || hay.includes('slice') || hay.includes('beef') || hay.includes('wagyu') || hay.includes('shortplate')) {
          return categories.some((c) => c.slug === 'slice-daging') ? 'slice-daging' : categories[0]?.slug || 'slice-daging';
        }
        if (
          hay.includes('bakso') ||
          hay.includes('seafood') ||
          hay.includes('chikuwa') ||
          hay.includes('dumpling') ||
          hay.includes('otak') ||
          hay.includes('steamboat') ||
          hay.includes('kaki naga')
        ) {
          return categories.some((c) => c.slug === 'bakso') ? 'bakso' : categories[0]?.slug || 'bakso';
        }
        if (hay.includes('saus') || hay.includes('saos') || hay.includes('sambal') || hay.includes('roti burger') || hay.includes('bun')) {
          return categories.some((c) => c.slug === 'pelengkap') ? 'pelengkap' : categories[0]?.slug || 'pelengkap';
        }
        if (categories.some((c) => c.slug === 'camilan')) return 'camilan';
        return categories[0]?.slug || 'nugget';
      };

      const getFallbackImageForCategory = (slug: string): string => {
        if (slug === 'sosis') return ASSET_IMAGES.sosis;
        if (slug === 'kentang') return ASSET_IMAGES.kentang;
        if (slug === 'donat') return ASSET_IMAGES.donat;
        if (slug === 'slice-daging') return ASSET_IMAGES.daging;
        if (slug === 'bakso') return ASSET_IMAGES.shopeeSumberSeleraBaksoKeju;
        if (slug === 'pelengkap') return ASSET_IMAGES.shopeeBernardiRotiBurger;
        if (slug === 'camilan') return ASSET_IMAGES.shopeeUdangKeju;
        return ASSET_IMAGES.nugget;
      };

      const headers = parseLine(lines[0]).map((h) => h.toLowerCase());
      const findCol = (aliases: string[], fallbackIndex: number): number => {
        const idx = headers.findIndex((h) => aliases.some((a) => h.includes(a)));
        return idx >= 0 ? idx : fallbackIndex;
      };

      const colSku = findCol(['sku', 'kode'], 0);
      const colName = findCol(['nama produk', 'nama', 'product'], 1);
      const colWeight = findCol(['berat', 'varian', 'ukuran', 'weight'], 2);
      const colPromo = findCol(['harga promo', 'promo', 'diskon'], 4);
      const colPrice = (() => {
        const exact = headers.findIndex((h) => h.includes('harga normal'));
        if (exact >= 0) return exact;
        const general = headers.findIndex(
          (h, i) => i !== colPromo && (h.includes('harga') || h.includes('price'))
        );
        return general >= 0 ? general : 3;
      })();
      const colStock = findCol(['stok', 'stock'], 5);
      const colCategory = findCol(['kategori', 'category'], 6);
      const colBrand = findCol(['merek', 'brand'], 7);
      const colDesc = findCol(['deskripsi', 'description'], 8);
      const colImg = findCol(['url gambar', 'gambar', 'foto', 'image'], 9);

      const nextProducts = [...products];
      const skuIndex = new Map<string, number>();
      const nameIndex = new Map<string, number>();
      nextProducts.forEach((p, idx) => {
        if (p.sku) skuIndex.set(p.sku.toUpperCase(), idx);
        if (p.name) nameIndex.set(p.name.toLowerCase(), idx);
      });

      const created: Product[] = [];
      let updatedCount = 0;
      const today = new Date().toISOString().slice(0, 10);

      for (let i = 1; i < lines.length; i += 1) {
        const cols = parseLine(lines[i]);
        const rawSku = (cols[colSku] || '').trim().toUpperCase();
        const rawName = (cols[colName] || '').trim();
        const rawWeight = (cols[colWeight] || '').trim();
        const rawPriceStr = cols[colPrice] !== undefined ? cols[colPrice].replace(/\D/g, '') : '';
        const rawPromoStr = cols[colPromo] !== undefined ? cols[colPromo].replace(/\D/g, '') : '';
        const rawStockStr = cols[colStock] !== undefined ? cols[colStock].replace(/\D/g, '') : '';
        const rawCategory = (cols[colCategory] || '').trim();
        const rawBrand = (cols[colBrand] || '').trim();
        const rawDesc = (cols[colDesc] || '').trim();
        const rawImg = (cols[colImg] || '').trim();

        const matchedIdx =
          (rawSku && skuIndex.has(rawSku) ? skuIndex.get(rawSku) : undefined) ??
          (rawName && nameIndex.has(rawName.toLowerCase()) ? nameIndex.get(rawName.toLowerCase()) : undefined);

        if (matchedIdx !== undefined && matchedIdx >= 0) {
          const existing = nextProducts[matchedIdx];
          const nextPrice = rawPriceStr ? Math.max(0, Number(rawPriceStr)) : existing.price;
          const nextPromo =
            cols[colPromo] === undefined
              ? existing.promoPrice && existing.promoPrice < nextPrice
                ? existing.promoPrice
                : null
              : rawPromoStr && Number(rawPromoStr) > 0 && Number(rawPromoStr) < nextPrice
                ? Number(rawPromoStr)
                : null;
          const nextStock = rawStockStr ? Math.max(0, Number(rawStockStr)) : existing.stock;
          const nextCat = rawCategory ? resolveCategorySlug(rawCategory, existing.name) : existing.categorySlug;

          nextProducts[matchedIdx] = {
            ...existing,
            weight: rawWeight || existing.weight,
            price: nextPrice,
            promoPrice: nextPromo,
            stock: nextStock,
            categorySlug: nextCat,
            brand: rawBrand || existing.brand,
            description: rawDesc || existing.description,
            imageUrl: isSafeImageUrl(rawImg) ? rawImg : existing.imageUrl,
          };
          updatedCount += 1;
        } else if (matchedIdx === undefined && rawName) {
          const price = rawPriceStr ? Math.max(0, Number(rawPriceStr)) : 0;
          const promoCandidate = rawPromoStr ? Math.max(0, Number(rawPromoStr)) : 0;
          const promoPrice = promoCandidate > 0 && promoCandidate < price ? promoCandidate : null;
          const stock = rawStockStr ? Math.max(0, Number(rawStockStr)) : 20;
          const catSlug = resolveCategorySlug(rawCategory, rawName);
          const sku = rawSku || `RH-SHP-${String(products.length + created.length + 1).padStart(3, '0')}`;
          const newProd: Product = {
            id: `csv-${Date.now()}-${i}`,
            sku,
            name: rawName,
            brand: rawBrand || 'RH Frozen',
            categorySlug: catSlug,
            weight: rawWeight || '1 Pack',
            price,
            promoPrice,
            stock,
            description:
              rawDesc ||
              `${rawName} tersedia di RH Frozen Food. Cocok untuk stok keluarga maupun kebutuhan usaha kuliner.`,
            storageTips: 'Simpan beku pada suhu -18°C.',
            imageUrl: isSafeImageUrl(rawImg) ? rawImg : getFallbackImageForCategory(catSlug),
            isActive: true,
            isBestseller: false,
            isNew: true,
            createdAt: today,
          };
          created.push(newProd);
          skuIndex.set(sku.toUpperCase(), -1);
          nameIndex.set(rawName.toLowerCase(), -1);
        }
      }

      if (updatedCount > 0 || created.length > 0) {
        onSaveProducts([...created, ...nextProducts]);
        const parts: string[] = [];
        if (updatedCount > 0) parts.push(`memperbarui ${updatedCount} produk`);
        if (created.length > 0) parts.push(`menambahkan ${created.length} produk baru`);
        setBulkMsg(`Berhasil ${parts.join(' dan ')} dari file CSV.`);
      } else {
        setBulkMsg('Tidak ada SKU atau nama produk yang dapat dibaca dari file CSV.');
      }
    } catch {
      setBulkMsg('Gagal membaca file CSV. Pastikan format file menggunakan koma (,) atau titik koma (;).');
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCatName.trim();
    if (!name) return;
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (categories.some((c) => c.slug === slug)) return;

    const newCat: Category = {
      id: `cat-${Date.now()}`,
      slug: slug || `kat-${Date.now()}`,
      name,
      description: newCatDesc.trim() || `Koleksi ${name} pilihan RH FROZEN FOOD.`,
      imageUrl: ASSET_IMAGES.nugget,
      order: categories.length + 1,
    };
    onSaveCategories([...categories, newCat]);
    setNewCatName('');
    setNewCatDesc('');
  };

  const handleDeleteCategory = (slug: string) => {
    const usedCount = products.filter((p) => p.categorySlug === slug).length;
    if (usedCount > 0) return;
    onSaveCategories(categories.filter((c) => c.slug !== slug));
  };

  const handleUpdateBundlePrice = (id: string, promoPrice: number) => {
    onSaveBundles(
      bundles.map((b) =>
        b.id === id ? {...b, promoPrice: Math.max(0, Math.round(promoPrice))} : b
      )
    );
  };

  const handleToggleBundleActive = (id: string) => {
    onSaveBundles(
      bundles.map((b) => (b.id === id ? {...b, isActive: !b.isActive} : b))
    );
  };

  const handleUpdateOrderStatus = (id: string, status: OrderStatus) => {
    onSaveOrders(orders.map((o) => (o.id === id ? {...o, status} : o)));
  };

  const handleDeleteOrder = (id: string) => {
    onSaveOrders(orders.filter((o) => o.id !== id));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setSettingsDraft((prev) => ({...prev, logoUrl: dataUrl}));
      setSettingsMsg('Logo siap disimpan. Klik Simpan Pengaturan untuk menerapkan.');
    } catch (err) {
      setSettingsMsg(err instanceof Error ? err.message : 'Gagal membaca file logo.');
    }
  };

  const handleQrisUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setSettingsDraft((prev) => ({...prev, qrisImageUrl: dataUrl}));
      setSettingsMsg('Gambar QRIS siap disimpan. Klik Simpan Pengaturan untuk menerapkan.');
    } catch (err) {
      setSettingsMsg(err instanceof Error ? err.message : 'Gagal membaca file QRIS.');
    }
  };

  const handleSaveSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(settingsDraft);
    if (newPasscode.trim().length >= 4) {
      storeRepository.saveLocalAdminPasscode(newPasscode.trim());
      setNewPasscode('');
    }
    setSettingsMsg('Pengaturan toko berhasil disimpan ke browser lokal.');
  };

  if (!unlocked) {
    return (
      <section className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white rounded-2xl border border-[#CBE6F7] p-6 sm:p-8 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#083358] text-white flex items-center justify-center mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display font-bold text-2xl text-[#083358] mb-1">
            Dashboard Admin
          </h1>
          <p className="text-xs text-slate-500 mb-5">
            Mode Penyimpanan Lokal (Browser)
          </p>

          <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 mb-5 leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <strong>Pemberitahuan Transparansi:</strong> Database online (Firebase) belum diaktifkan, sehingga perubahan produk, kategori, dan pesanan saat ini disimpan secara lokal di browser (<code className="font-mono">localStorage</code>). Gerbang masuk ini hanya penguncian antarmuka demo, <strong>bukan</strong> autentikasi backend produksi.
            </div>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-[#083358] mb-1.5">
                Kode Akses Lokal Demo
              </label>
              <input
                id="admin-passcode"
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Masukkan kode akses demo"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm text-[#083358] focus:bg-white focus:border-[#083358] focus:outline-none"
              />
              <p className="text-[11px] text-slate-500 mt-1.5">
                Kode demo default: <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">rhadmin2026</code>
              </p>
              {authError && <p className="text-xs text-[#E53935] mt-1.5">{authError}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#083358] hover:bg-[#0C4A6E] text-white text-sm font-bold transition-colors"
            >
              Buka Dashboard Admin Lokal
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full py-2 text-xs text-slate-500 hover:text-[#083358]"
            >
              Kembali ke Toko
            </button>
          </form>
        </div>
      </section>
    );
  }

  const tabs: Array<{id: AdminTab; label: string}> = [
    {id: 'overview', label: 'Ringkasan'},
    {id: 'products', label: `Produk (${products.length})`},
    {id: 'categories', label: 'Kategori & Promo'},
    {id: 'orders', label: `Pesanan (${orders.length})`},
    {id: 'settings', label: 'Toko & Logo'},
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      {/* Top admin bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-[#CBE6F7]">
        <div>
          <p className="text-xs font-semibold text-[#0284C7] mb-0.5">
            Mode Pengelola Lokal (localStorage)
          </p>
          <h1 className="font-display font-extrabold text-2xl text-[#083358]">
            Dashboard Admin · {settings.storeName}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExitAdmin}
            className="px-3.5 py-2 rounded-lg border border-[#CBE6F7] bg-white text-xs font-semibold text-[#083358] hover:bg-[#EFF8FF]"
          >
            Lihat Toko
          </button>
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#083358] text-white text-xs font-semibold hover:bg-[#0C4A6E]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Kunci Panel</span>
          </button>
        </div>
      </div>

      {/* Honest limitation banner */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 mb-6">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
        <p>
          Seluruh perubahan (harga, promo, stok, produk, logo, dan pesanan) disimpan pada browser ini saja menggunakan <code className="font-mono">localStorage</code>. Struktur kode repository sudah siap dihubungkan ke database online bila Anda mengaktifkannya nanti.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? 'bg-[#083358] text-white'
                : 'bg-white border border-[#CBE6F7] text-slate-700 hover:bg-[#EFF8FF]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-[#CBE6F7] p-5">
              <p className="text-xs text-slate-500">Produk Aktif</p>
              <p className="font-display font-extrabold text-2xl text-[#083358] tabular-nums mt-1">
                {kpis.activeCount}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Dari {products.length} total produk</p>
            </div>
            <div className="bg-white rounded-xl border border-[#CBE6F7] p-5">
              <p className="text-xs text-slate-500">Produk Sedang Promo</p>
              <p className="font-display font-extrabold text-2xl text-[#0284C7] tabular-nums mt-1">
                {kpis.promoCount}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">{bundles.filter((b) => b.isActive).length} paket bundling aktif</p>
            </div>
            <div className="bg-white rounded-xl border border-[#CBE6F7] p-5">
              <p className="text-xs text-slate-500">Draft Pesanan Lokal</p>
              <p className="font-display font-extrabold text-2xl text-[#083358] tabular-nums mt-1">
                {kpis.orderCount}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Dari checkout browser ini</p>
            </div>
            <div className="bg-white rounded-xl border border-[#CBE6F7] p-5">
              <p className="text-xs text-slate-500">Total Nilai Pesanan Lokal</p>
              <p className="font-display font-extrabold text-xl sm:text-2xl text-[#083358] tabular-nums mt-1">
                {formatRupiah(kpis.totalRevenue)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Belum termasuk pesanan batal</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#CBE6F7] p-5">
            <h2 className="font-display font-bold text-base text-[#083358] mb-1">
              {kpis.hasRealOrderStats ? 'Produk Terlaris dari Pesanan Lokal' : 'Produk Unggulan (Tanda Terlaris)'}
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              {kpis.hasRealOrderStats
                ? 'Dihitung otomatis dari draft pesanan yang masuk lewat form checkout.'
                : 'Belum ada pesanan checkout yang masuk di browser ini. Berikut daftar produk yang ditandai sebagai terlaris di katalog.'}
            </p>
            <ul className="divide-y divide-slate-100">
              {kpis.topProducts.map((item, idx) => (
                <li key={item.name} className="py-2.5 flex items-center justify-between text-sm">
                  <span className="text-[#083358] font-medium">
                    <span className="font-mono text-xs text-slate-400 mr-2">0{idx + 1}.</span>
                    {item.name}
                  </span>
                  {kpis.hasRealOrderStats && (
                    <span className="text-xs text-slate-600 tabular-nums">
                      {item.qty} terjual · {formatRupiah(item.revenue)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-slate-700 leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#083358]" />
            <p>
              <strong className="text-[#083358]">Impor Massal Produk & Harga Shopee:</strong> Shopee belum terhubung otomatis sehingga katalog tidak tertarik sendiri dari link toko. Gunakan <strong>Ekspor CSV</strong> untuk mengunduh template, tambahkan semua baris produk Shopee (kolom opsional: <em>Kategori, Merek, Deskripsi, URL Gambar</em>), lalu klik <strong>Impor CSV Produk</strong> untuk memperbarui harga/stok sekaligus menambahkan produk baru secara massal.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama produk, merek, SKU..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#CBE6F7] text-sm text-[#083358]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#CBE6F7] hover:bg-[#EFF8FF] text-[#083358] text-xs font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Ekspor CSV</span>
              </button>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#083358] hover:bg-[#0C4A6E] text-white text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Impor CSV Produk</span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleImportCsv}
                  className="sr-only"
                />
              </label>
              <button
                type="button"
                onClick={openAddProduct}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:from-[#0EA5E9] hover:to-[#0284C7] text-white text-xs font-bold transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Produk</span>
              </button>
            </div>
          </div>

          {bulkMsg && (
            <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-lg">
              {bulkMsg}
            </p>
          )}

          <div className="bg-white rounded-xl border border-[#CBE6F7] overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm min-w-[820px]">
              <thead className="bg-[#EFF8FF] text-slate-600 text-xs border-b border-[#CBE6F7]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Produk</th>
                  <th className="py-3 px-3 font-semibold">Kategori</th>
                  <th className="py-3 px-3 font-semibold">Harga Normal (Rp)</th>
                  <th className="py-3 px-3 font-semibold">Harga Promo (Rp)</th>
                  <th className="py-3 px-3 font-semibold">Stok</th>
                  <th className="py-3 px-3 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((p) => {
                  const catName = categories.find((c) => c.slug === p.categorySlug)?.name || p.categorySlug;
                  return (
                    <tr key={p.id} className="hover:bg-[#EFF8FF]/70">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-3">
                          <ProductImage
                            src={p.imageUrl}
                            alt={p.name}
                            cropStyle={p.cropStyle}
                            className="w-10 h-10 rounded-md shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#083358] truncate max-w-[220px]">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {p.brand} · {p.weight}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{catName}</td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          min={0}
                          aria-label={`Harga normal ${p.name}`}
                          value={p.price}
                          onChange={(e) => handleInlineProductUpdate(p.id, 'price', e.target.value)}
                          className="w-28 px-2 py-1 rounded border border-[#CBE6F7] bg-[#EFF8FF] focus:bg-white focus:border-[#083358] font-mono text-xs tabular-nums"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          min={0}
                          aria-label={`Harga promo ${p.name}`}
                          placeholder="—"
                          value={p.promoPrice ?? ''}
                          onChange={(e) => handleInlineProductUpdate(p.id, 'promoPrice', e.target.value)}
                          className="w-28 px-2 py-1 rounded border border-[#CBE6F7] bg-[#EFF8FF] focus:bg-white focus:border-[#0284C7] text-[#0284C7] font-mono text-xs tabular-nums"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          min={0}
                          aria-label={`Stok ${p.name}`}
                          value={p.stock}
                          onChange={(e) => handleInlineProductUpdate(p.id, 'stock', e.target.value)}
                          className="w-16 px-2 py-1 rounded border border-[#CBE6F7] bg-[#EFF8FF] focus:bg-white focus:border-[#083358] font-mono text-xs tabular-nums"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => handleToggleProductActive(p.id)}
                          className={`text-xs font-semibold hover:underline ${
                            p.isActive ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        >
                          {p.isActive ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            aria-label={`Edit ${p.name}`}
                            className="p-1.5 rounded hover:bg-[#E0F2FE]/70 text-[#083358]"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            aria-label={`Hapus ${p.name}`}
                            className="p-1.5 rounded hover:bg-red-50 text-[#E53935]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES & PROMO BUNDLES TAB */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Categories */}
          <div className="bg-white rounded-xl border border-[#CBE6F7] p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#083358]">Kelola Kategori</h2>
            <ul className="divide-y divide-slate-100">
              {categories.map((c) => {
                const count = products.filter((p) => p.categorySlug === c.slug).length;
                return (
                  <li key={c.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#083358]">
                        {c.name}{' '}
                        <span className="text-xs font-normal text-slate-400 tabular-nums">
                          ({count} produk)
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 truncate">{c.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={count > 0}
                      onClick={() => handleDeleteCategory(c.slug)}
                      title={count > 0 ? 'Tidak dapat menghapus kategori yang masih berisi produk' : 'Hapus kategori'}
                      className="p-1.5 rounded text-[#E53935] hover:bg-red-50 disabled:text-slate-300 disabled:hover:bg-transparent shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                );
              })}
            </ul>

            <form onSubmit={handleAddCategory} className="pt-4 border-t border-[#CBE6F7] space-y-2.5">
              <p className="text-xs font-semibold text-[#083358]">Tambah Kategori Baru</p>
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Nama kategori (mis: Dimsum)"
                className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
              />
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Deskripsi singkat kategori"
                className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#083358] text-white text-xs font-bold hover:bg-[#0C4A6E]"
              >
                Simpan Kategori
              </button>
            </form>
          </div>

          {/* Promo Bundles */}
          <div className="bg-white rounded-xl border border-[#CBE6F7] p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#083358]">Harga Paket Bundling</h2>
            <ul className="divide-y divide-slate-100">
              {bundles.map((b) => (
                <li key={b.id} className="py-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-[#083358]">{b.name}</p>
                      <p className="text-[11px] text-slate-500">
                        Normal: {formatRupiah(b.originalPrice)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleBundleActive(b.id)}
                      className={`text-xs font-semibold ${
                        b.isActive ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {b.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-slate-500">Harga Promo (Rp):</label>
                    <input
                      type="number"
                      value={b.promoPrice}
                      onChange={(e) => handleUpdateBundlePrice(b.id, Number(e.target.value))}
                      className="w-32 px-2.5 py-1.5 rounded-md bg-[#EFF8FF] border border-[#CBE6F7] text-xs font-mono tabular-nums"
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="bg-white rounded-xl border border-[#CBE6F7] overflow-hidden">
          {orders.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display font-bold text-base text-[#083358] mb-1">
                Belum ada draft pesanan tercatat
              </p>
              <p className="text-xs text-slate-500">
                Saat pelanggan menekan Checkout via WhatsApp pada website ini, draft pesanan akan tampil di sini.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {orders.map((order) => (
                <li key={order.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#083358]">
                        {order.orderCode} · {new Date(order.createdAt).toLocaleString('id-ID')}
                      </p>
                      <p className="font-display font-bold text-base text-[#083358] mt-0.5">
                        {order.customer.fullName} ({order.customer.whatsapp})
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.customer.address}, Kec. {order.customer.district}, {order.customer.city}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-xs font-semibold text-[#083358]"
                      >
                        <option value="Menunggu Konfirmasi WA">Menunggu Konfirmasi WA</option>
                        <option value="Dikonfirmasi">Dikonfirmasi</option>
                        <option value="Selesai">Selesai</option>
                        <option value="Dibatalkan">Dibatalkan</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(order.id)}
                        aria-label={`Hapus pesanan ${order.orderCode}`}
                        className="p-1.5 rounded text-[#E53935] hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#EFF8FF] rounded-lg p-3 text-xs text-slate-700 space-y-1">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <span className="tabular-nums font-medium">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-2 border-t border-[#CBE6F7] font-bold text-[#083358]">
                      <span>Total ({order.shippingPendingConfirm ? 'Ongkir menunggu konfirmasi' : `Ongkir ${formatRupiah(order.shippingFee)}`})</span>
                      <span className="tabular-nums">{formatRupiah(order.total)}</span>
                    </div>
                  </div>

                  <a
                    href={buildWhatsappUrl(
                      order.customer.whatsapp,
                      `Halo ${order.customer.fullName}, ini admin ${settings.storeName} terkait pesanan ${order.orderCode}. Status pesanan: ${order.status}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:text-[#083358] hover:underline"
                  >
                    <span>Hubungi Pelanggan via WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* SETTINGS & LOGO TAB */}
      {tab === 'settings' && (
        <form onSubmit={handleSaveSettingsSubmit} className="bg-white rounded-xl border border-[#CBE6F7] p-6 space-y-6 max-w-3xl">
          <div>
            <h2 className="font-display font-bold text-lg text-[#083358] mb-1">
              Logo & Identitas Toko
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Unggah foto logo asli <strong>RH FROZEN FOOD</strong> Anda di sini agar langsung tampil di Header, Hero, Footer, dan RH Assistant.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <img
                src={settingsDraft.logoUrl}
                alt="Preview Logo"
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-xl object-contain border border-[#CBE6F7] bg-black"
              />
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#083358] text-white text-xs font-bold cursor-pointer hover:bg-[#0C4A6E]">
                  <ImagePlus className="w-4 h-4" />
                  <span>Unggah Logo Asli</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setSettingsDraft((prev) => ({...prev, logoUrl: ASSET_IMAGES.logo}))}
                  className="px-3.5 py-2 rounded-lg border border-[#CBE6F7] text-xs font-semibold text-slate-700 hover:bg-[#EFF8FF]"
                >
                  Pakai Logo Default
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#083358] mb-1">Nama Toko</label>
              <input
                type="text"
                value={settingsDraft.storeName}
                onChange={(e) => setSettingsDraft((p) => ({...p, storeName: e.target.value}))}
                className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#083358] mb-1">Nomor WhatsApp</label>
              <input
                type="text"
                value={settingsDraft.whatsappNumber}
                onChange={(e) => setSettingsDraft((p) => ({...p, whatsappNumber: e.target.value}))}
                className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#083358] mb-1">Link Shopee Resmi</label>
            <input
              type="url"
              value={settingsDraft.shopeeUrl}
              onChange={(e) => setSettingsDraft((p) => ({...p, shopeeUrl: e.target.value}))}
              className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#083358] mb-1">Slogan</label>
            <input
              type="text"
              value={settingsDraft.slogan}
              onChange={(e) => setSettingsDraft((p) => ({...p, slogan: e.target.value}))}
              className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#083358] mb-1">Teks Banner Promo Atas</label>
            <input
              type="text"
              value={settingsDraft.announcementText}
              onChange={(e) => setSettingsDraft((p) => ({...p, announcementText: e.target.value}))}
              className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#083358] mb-1">Ongkir Kurir Lokal (Rp)</label>
              <input
                type="number"
                value={settingsDraft.localCourierFee}
                onChange={(e) =>
                  setSettingsDraft((p) => ({...p, localCourierFee: Math.max(0, Number(e.target.value))}))
                }
                className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#083358] mb-1">Batas Gratis Ongkir Lokal (Rp)</label>
              <input
                type="number"
                value={settingsDraft.freeShippingThreshold}
                onChange={(e) =>
                  setSettingsDraft((p) => ({
                    ...p,
                    freeShippingThreshold: Math.max(0, Number(e.target.value)),
                  }))
                }
                className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          {/* Akun Pembayaran Resmi */}
          <div className="pt-4 border-t border-[#CBE6F7] space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#083358]">
                Akun Pembayaran Resmi (QRIS, BCA & BNI)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ditampilkan otomatis di halaman Checkout, konfirmasi WhatsApp, dan Panduan Pemesanan.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#083358] mb-1">NMID QRIS</label>
                <input
                  type="text"
                  value={settingsDraft.qrisNmid || ''}
                  onChange={(e) => setSettingsDraft((p) => ({...p, qrisNmid: e.target.value}))}
                  placeholder="ID1026523833063"
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#083358] mb-1">Batas Waktu Pembayaran</label>
                <input
                  type="text"
                  value={settingsDraft.paymentDeadlineText || ''}
                  onChange={(e) => setSettingsDraft((p) => ({...p, paymentDeadlineText: e.target.value}))}
                  placeholder="Pembayaran maksimal 1 jam setelah checkout"
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#083358] mb-1">Nomor Rekening BCA</label>
                <input
                  type="text"
                  value={settingsDraft.bankBcaAccount || ''}
                  onChange={(e) => setSettingsDraft((p) => ({...p, bankBcaAccount: e.target.value}))}
                  placeholder="4240397582"
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#083358] mb-1">Nomor Rekening BNI</label>
                <input
                  type="text"
                  value={settingsDraft.bankBniAccount || ''}
                  onChange={(e) => setSettingsDraft((p) => ({...p, bankBniAccount: e.target.value}))}
                  placeholder="1847226406"
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm font-mono"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {settingsDraft.qrisImageUrl && (
                <img
                  src={settingsDraft.qrisImageUrl}
                  alt="Preview QRIS"
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg border border-[#CBE6F7] bg-white object-contain p-1"
                />
              )}
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#083358] text-white text-xs font-bold cursor-pointer hover:bg-[#0C4A6E]">
                <ImagePlus className="w-4 h-4" />
                <span>{settingsDraft.qrisImageUrl ? 'Ganti Gambar QRIS' : 'Unggah Gambar QRIS (Opsional)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQrisUpload}
                  className="sr-only"
                />
              </label>
              {settingsDraft.qrisImageUrl && (
                <button
                  type="button"
                  onClick={() => setSettingsDraft((prev) => ({...prev, qrisImageUrl: ''}))}
                  className="px-3 py-2 rounded-lg border border-[#CBE6F7] text-xs font-semibold text-slate-600 hover:bg-[#EFF8FF]"
                >
                  Hapus Gambar QRIS
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#083358] mb-1">
              Ganti Kode Akses Demo Lokal (Opsional)
            </label>
            <input
              type="text"
              value={newPasscode}
              onChange={(e) => setNewPasscode(e.target.value)}
              placeholder="Minimal 4 karakter (kosongkan jika tidak ingin ubah)"
              className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm max-w-xs"
            />
          </div>

          {settingsMsg && (
            <p className="text-xs font-semibold text-emerald-700">{settingsMsg}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#CBE6F7]">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#083358] hover:bg-[#0C4A6E] text-white text-sm font-bold"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Pengaturan</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onResetDefaults();
                setSettingsDraft(storeRepository.getSettings());
                setSettingsMsg('Data katalog berhasil dikembalikan ke 50 produk bawaan.');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#CBE6F7] text-xs font-semibold text-slate-600 hover:text-[#E53935] hover:border-[#E53935]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset ke 50 Produk Awal</span>
            </button>
          </div>
        </form>
      )}

      {/* Product Add/Edit Modal */}
      {showProductForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#062240]/65 backdrop-blur-xs"
          onClick={() => setShowProductForm(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto animate-panel-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-[#CBE6F7] flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#083358]">
                {editingId ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProductForm} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#083358] mb-1">
                    Nama Produk *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm((f) => ({...f, name: e.target.value}))}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083358] mb-1">Merek</label>
                  <input
                    type="text"
                    value={productForm.brand}
                    onChange={(e) => setProductForm((f) => ({...f, brand: e.target.value}))}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#083358] mb-1">Kategori</label>
                  <select
                    value={productForm.categorySlug}
                    onChange={(e) => setProductForm((f) => ({...f, categorySlug: e.target.value}))}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083358] mb-1">
                    Berat / Ukuran Kemasan
                  </label>
                  <input
                    type="text"
                    value={productForm.weight}
                    onChange={(e) => setProductForm((f) => ({...f, weight: e.target.value}))}
                    placeholder="Contoh: 500 g atau Isi 12 pcs"
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#083358] mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.price}
                    onChange={(e) => setProductForm((f) => ({...f, price: Number(e.target.value)}))}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083358] mb-1">
                    Harga Promo (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.promoPrice}
                    onChange={(e) => setProductForm((f) => ({...f, promoPrice: e.target.value}))}
                    placeholder="Opsional"
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083358] mb-1">Stok</label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.stock}
                    onChange={(e) => setProductForm((f) => ({...f, stock: Number(e.target.value)}))}
                    className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#083358] mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm((f) => ({...f, description: e.target.value}))}
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF8FF] border border-[#CBE6F7] text-sm"
                />
              </div>

              {/* Image upload or preset */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#083358]">Foto Produk</p>
                <div className="flex flex-wrap items-center gap-3">
                  <ProductImage
                    src={productForm.imageUrl}
                    alt="Preview"
                    className="w-16 h-16 rounded-lg border border-[#CBE6F7]"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#083358] text-white text-xs font-bold cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Upload Gambar</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      className="sr-only"
                    />
                  </label>
                  <div className="flex gap-1.5 flex-wrap">
                    {[
                      {label: 'Pancake Durian', url: ASSET_IMAGES.shopeePancakeDurian},
                      {label: 'Udang Keju', url: ASSET_IMAGES.shopeeUdangKeju},
                      {label: 'Richeese Naget', url: ASSET_IMAGES.shopeeRicheeseNaget},
                      {label: 'Sosis Solo ASRI', url: ASSET_IMAGES.shopeeSosisSoloAsri},
                      {label: 'Nugget Champ', url: ASSET_IMAGES.nuggetChamp},
                      {label: 'Nugget Fiesta', url: ASSET_IMAGES.nuggetFiesta},
                      {label: 'Nugget So Good', url: ASSET_IMAGES.nuggetSoGood},
                      {label: 'Nugget Belfoods', url: ASSET_IMAGES.nuggetBelfoods},
                      {label: 'Nugget Kanzler', url: ASSET_IMAGES.nuggetKanzler},
                      {label: 'Nugget Klasik', url: ASSET_IMAGES.nugget},
                      {label: 'Nugget Crispy', url: ASSET_IMAGES.nuggetCrispy},
                      {label: 'Dino/Stick/Tempura', url: ASSET_IMAGES.nuggetDinoStick},
                      {label: 'Sosis Kanzler', url: ASSET_IMAGES.sosisKanzler},
                      {label: 'Sosis Kimbo', url: ASSET_IMAGES.sosisKimbo},
                      {label: 'Sosis Champ', url: ASSET_IMAGES.sosisChamp},
                      {label: 'Sosis Fiesta', url: ASSET_IMAGES.sosisFiesta},
                      {label: 'Sosis Belfoods', url: ASSET_IMAGES.sosisBelfoods},
                      {label: 'Sosis Keju', url: ASSET_IMAGES.sosis},
                      {label: 'Sosis Bakar/Cocktail', url: ASSET_IMAGES.sosisBakarJumbo},
                      {label: 'French Fries', url: ASSET_IMAGES.kentang},
                      {label: 'Snack Kentang', url: ASSET_IMAGES.kentangSnackMix},
                      {label: 'Donat Glaze', url: ASSET_IMAGES.donat},
                      {label: 'Donat Kentang/Bombo', url: ASSET_IMAGES.donatKentangBombo},
                      {label: 'Beef Slice', url: ASSET_IMAGES.daging},
                      {label: 'Bulgogi & Chicken', url: ASSET_IMAGES.dagingBulgogiChicken},
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setProductForm((f) => ({...f, imageUrl: preset.url}))}
                        className="px-2.5 py-1 rounded bg-[#EFF8FF] text-[11px] font-medium text-[#083358] hover:bg-[#E0F2FE]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium text-[#083358]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isActive}
                    onChange={(e) => setProductForm((f) => ({...f, isActive: e.target.checked}))}
                    className="accent-[#083358]"
                  />
                  <span>Tampilkan di Toko</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isBestseller}
                    onChange={(e) =>
                      setProductForm((f) => ({...f, isBestseller: e.target.checked}))
                    }
                    className="accent-[#083358]"
                  />
                  <span>Tandai Terlaris</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isNew}
                    onChange={(e) => setProductForm((f) => ({...f, isNew: e.target.checked}))}
                    className="accent-[#083358]"
                  />
                  <span>Tandai Terbaru</span>
                </label>
              </div>

              {formMsg && <p className="text-xs text-[#E53935]">{formMsg}</p>}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="px-4 py-2 rounded-lg border border-[#CBE6F7] text-xs font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:from-[#0EA5E9] hover:to-[#0284C7] text-white text-xs font-bold transition-all"
                >
                  {editingId ? 'Simpan Perubahan' : 'Tambahkan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * Tipe data UI EaterSive versi WhatsApp.
 *
 * Tidak ada backend/database: katalog berasal dari `src/data/services.ts`
 * dan pesanan disimpan di browser (localStorage) lalu dikirim ke WhatsApp.
 */

export type ServiceCategory = 'Cleaning' | 'Treatment' | 'Repair' | 'Unyellowing';

export interface CatalogService {
  id: string;
  name: string;
  description: string;
  category: ServiceCategory;
  price: number;
  priceLabel: string;
  estimate: string;
  rating: number;
  reviewCount: number;
  image: string;
  thumbnail: string;
  search: string;
}

/** Jumlah layanan yang dipilih, key adalah id layanan. */
export type CartItems = Record<string, number>;

export interface CheckoutAddress {
  address: string;
  recipient: string;
  phone: string;
  notes: string;
}

/** Status pesanan lokal; status sebenarnya dikonfirmasi lewat WhatsApp. */
export type LocalOrderStatus = 'Menunggu Konfirmasi' | 'Diproses' | 'Selesai' | 'Dibatalkan';

export interface LocalOrderItem {
  serviceId: string;
  name: string;
  category: ServiceCategory;
  price: number;
  quantity: number;
  subtotal: number;
  estimate: string;
  image: string;
}

export interface LocalOrder {
  orderId: string;
  createdAt: string;
  address: CheckoutAddress;
  items: LocalOrderItem[];
  total: number;
  status: LocalOrderStatus;
}

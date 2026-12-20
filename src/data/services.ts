import type { CatalogService } from '../types/eatersive';

export interface ServiceSeed {
  id: string;
  name: string;
  description: string;
  category: CatalogService['category'];
  price: number;
  estimate: string;
  image: string;
}

const SERVICE_SEEDS: ServiceSeed[] = [
  {
    id: 'basic',
    name: 'Basic Cleaning',
    description: 'Cuci bagian luar dan dalam untuk sepatu yang perawatannya rutin.',
    category: 'Cleaning',
    price: 35000,
    estimate: '2–3 Hari',
    image: '/service-images/basic.jpg',
  },
  {
    id: 'hard',
    name: 'Hard Cleaning',
    description: 'Pembersihan menyeluruh untuk sepatu yang sudah cukup kotor.',
    category: 'Cleaning',
    price: 60000,
    estimate: '3–5 Hari',
    image: '/service-images/hard.jpg',
  },
  {
    id: 'suede-nubuck',
    name: 'Suede / Nubuck',
    description: 'Perawatan khusus untuk sepatu berbahan suede dan nubuck.',
    category: 'Treatment',
    price: 75000,
    estimate: '3–5 Hari',
    image: '/service-images/suede-nubuck.jpg',
  },
  {
    id: 'hat-cap',
    name: 'Hat / Cap',
    description: 'Pembersihan topi dan cap agar kembali bersih dan segar.',
    category: 'Cleaning',
    price: 30000,
    estimate: '2–3 Hari',
    image: '/service-images/hat-cap.jpg',
  },
  {
    id: 'flat-kids',
    name: 'Flat Shoes & Kid Shoes',
    description: 'Cuci sepatu flat, kanvas, dan sepatu anak dengan bahan lembut.',
    category: 'Cleaning',
    price: 40000,
    estimate: '2–3 Hari',
    image: '/service-images/flat-kids.jpg',
  },
];

/**
 * Katalog layanan statis untuk versi WhatsApp.
 * Tidak ada backend/database — ubah daftar ini untuk menambah atau mengganti layanan.
 */
export const SERVICES: CatalogService[] = SERVICE_SEEDS.map((seed) => ({
  ...seed,
  priceLabel: `Rp ${seed.price.toLocaleString('id-ID')}`,
  rating: 0,
  reviewCount: 0,
  thumbnail: seed.image,
  search: `${seed.name} ${seed.description} ${seed.category}`.toLocaleLowerCase('id'),
}));

export const SERVICE_BY_ID: Record<string, CatalogService> = Object.fromEntries(
  SERVICES.map((service) => [service.id, service]),
);

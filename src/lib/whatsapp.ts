import type { LocalOrder } from '../types/eatersive';
import { formatCurrency } from './checkout';

/** Nomor WhatsApp tujuan pesanan. Ubah di sini bila nomor berganti. */
export const WHATSAPP_NUMBER = '6285730113687';

export const GENERAL_CHAT_MESSAGE =
  'Halo EaterSive, saya ingin bertanya tentang layanan.';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Buka chat WhatsApp di tab baru dengan pesan yang sudah terisi. */
export function openWhatsApp(message: string): void {
  window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
}

/** Pesan rincian pesanan untuk dikirim ke admin lewat WhatsApp. */
export function buildOrderMessage(order: LocalOrder): string {
  const { address, items } = order;
  const lines = [
    'Halo EaterSive, saya ingin memesan layanan:',
    '',
    `Nama: ${address.recipient}`,
    `No. Telp: ${address.phone}`,
    `Alamat: ${address.address}`,
    `Catatan: ${address.notes || '-'}`,
    '',
    'Layanan yang dipilih:',
    ...items.map(
      (item, index) =>
        `${index + 1}. ${item.name} × ${item.quantity} — ${formatCurrency(item.subtotal)}`,
    ),
    '',
    `Total estimasi: ${formatCurrency(order.total)}`,
    'Metode: Konfirmasi via WhatsApp',
    '',
    'Mohon konfirmasi ketersediaan layanan, jadwal penjemputan, dan pembayaran. Terima kasih.',
  ];

  return lines.join('\n');
}

export function buildOrderStatusMessage(order: LocalOrder): string {
  return `Halo EaterSive, saya ingin menanyakan status pesanan ${order.orderId} atas nama ${order.address.recipient}.`;
}

export function buildReviewMessage(
  order: LocalOrder | null,
  rating: number,
  reviewText: string,
): string {
  return [
    'Halo EaterSive, saya ingin mengirim ulasan:',
    '',
    ...(order ? [`No. Pesanan: ${order.orderId}`, `Nama: ${order.address.recipient}`] : []),
    `Rating: ${rating}/5`,
    `Ulasan: ${reviewText.trim()}`,
  ].join('\n');
}

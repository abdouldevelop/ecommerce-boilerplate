export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'E-Shop';
export const SITE_DESCRIPTION = 'Votre boutique en ligne de confiance';

export const PAYMENT_CHANNELS = [
  { id: 'CARD', label: 'Carte bancaire', icon: 'CreditCard' },
  { id: 'ORANGE_MONEY', label: 'Orange Money', icon: 'Smartphone' },
  { id: 'MTN_MONEY', label: 'MTN Money', icon: 'Smartphone' },
  { id: 'WAVE', label: 'Wave', icon: 'Smartphone' },
  { id: 'FLOOZ', label: 'Flooz', icon: 'Smartphone' },
] as const;

export const ORDER_STATUSES = [
  { value: 'PENDING', label: 'En attente' },
  { value: 'CONFIRMED', label: 'Confirmee' },
  { value: 'PROCESSING', label: 'En traitement' },
  { value: 'SHIPPED', label: 'Expediee' },
  { value: 'DELIVERED', label: 'Livree' },
  { value: 'CANCELLED', label: 'Annulee' },
] as const;

export const ITEMS_PER_PAGE = 20;

// WhatsApp
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '';
export const WHATSAPP_MESSAGE = process.env.NEXT_PUBLIC_WHATSAPP_MESSAGE || 'Bonjour, j\'ai une question.';

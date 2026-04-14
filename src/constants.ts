import { Language, Currency } from './types';

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'bn', label: 'বাংলা (Bengali)' },
];

export const CURRENCIES: { code: Currency; symbol: string; rate: number }[] = [
  { code: 'USD', symbol: '$', rate: 1 },
  { code: 'BDT', symbol: '৳', rate: 110 },
  { code: 'EUR', symbol: '€', rate: 0.92 },
  { code: 'SAR', symbol: '﷼', rate: 3.75 },
];

export const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Home',
  'Beauty',
  'Sports',
  'Toys',
];

export const PARTNERS = ['Amazon', 'AliExpress', 'Daraz'];

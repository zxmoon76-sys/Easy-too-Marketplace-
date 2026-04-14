export type Language = 'en' | 'bn';
export type Currency = 'USD' | 'BDT' | 'EUR' | 'SAR';

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: Currency;
  image: string;
  category: string;
  sellerId: string;
  isAffiliate: boolean;
  affiliateSource?: 'Amazon' | 'AliExpress' | 'Daraz';
  affiliateUrl?: string;
  createdAt: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'buyer' | 'seller' | 'admin';
}

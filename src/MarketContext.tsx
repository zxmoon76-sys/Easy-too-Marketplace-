import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, Currency } from './types';
import { CURRENCIES } from './constants';

interface MarketContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (cur: Currency) => void;
  formatPrice: (price: number, fromCurrency?: Currency) => string;
  t: (key: string) => string;
}

const MarketContext = createContext<MarketContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
  en: {
    home: 'Home',
    electronics: 'Electronics',
    fashion: 'Fashion',
    sell: 'Sell an Item',
    search: 'Search products...',
    buy_partner: 'Buy from Partner',
    local_market: 'Local Marketplace',
    global_partners: 'Global Partners',
    market_stats: 'E-commerce Market Stats',
    seller_dashboard: 'Seller Dashboard',
    login: 'Login',
    signup: 'Sign Up',
    contact_buyer: 'Contact Buyer',
    all_categories: 'All Categories',
  },
  bn: {
    home: 'হোম',
    electronics: 'ইলেকট্রনিক্স',
    fashion: 'ফ্যাশন',
    sell: 'পণ্য বিক্রি করুন',
    search: 'পণ্য খুঁজুন...',
    buy_partner: 'পার্টনার থেকে কিনুন',
    local_market: 'স্থানীয় বাজার',
    global_partners: 'গ্লোবাল পার্টনার',
    market_stats: 'ই-কমার্স মার্কেট পরিসংখ্যান',
    seller_dashboard: 'সেলার ড্যাশবোর্ড',
    login: 'লগইন',
    signup: 'সাইন আপ',
    contact_buyer: 'ক্রেতার সাথে যোগাযোগ',
    all_categories: 'সব ক্যাটাগরি',
  }
};

export const MarketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [currency, setCurrency] = useState<Currency>('USD');

  const t = (key: string) => translations[language][key] || key;

  const formatPrice = (price: number, fromCurrency: Currency = 'USD') => {
    const targetCurrency = CURRENCIES.find(c => c.code === currency);
    const sourceCurrency = CURRENCIES.find(c => c.code === fromCurrency);
    
    if (!targetCurrency || !sourceCurrency) return `${price}`;

    // Convert to USD first, then to target
    const priceInUsd = price / sourceCurrency.rate;
    const finalPrice = priceInUsd * targetCurrency.rate;

    return `${targetCurrency.symbol}${finalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <MarketContext.Provider value={{ language, setLanguage, currency, setCurrency, formatPrice, t }}>
      {children}
    </MarketContext.Provider>
  );
};

export const useMarket = () => {
  const context = useContext(MarketContext);
  if (!context) throw new Error('useMarket must be used within a MarketProvider');
  return context;
};

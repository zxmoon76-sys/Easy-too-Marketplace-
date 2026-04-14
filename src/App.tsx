/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from './firebase';
import { MarketProvider, useMarket } from './MarketContext';
import { AuthProvider, useAuth } from './AuthContext';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { MarketStats } from './components/MarketStats';
import { SellerDashboard } from './components/SellerDashboard';
import { Product } from './types';
import { CATEGORIES } from './constants';
import { Button } from './components/ui/button';
import { ScrollArea, ScrollBar } from './components/ui/scroll-area';

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'm1',
    title: 'iPhone 15 Pro Max - 256GB',
    description: 'Latest Apple iPhone with Titanium design.',
    price: 1199,
    currency: 'USD',
    image: 'https://picsum.photos/seed/iphone/800/800',
    category: 'Electronics',
    sellerId: 'local_1',
    isAffiliate: false,
    createdAt: Date.now(),
  },
  {
    id: 'm2',
    title: 'Samsung 65" QLED 4K Smart TV',
    description: 'Experience stunning clarity with QLED technology.',
    price: 1499,
    currency: 'USD',
    image: 'https://picsum.photos/seed/tv/800/800',
    category: 'Electronics',
    sellerId: 'amazon_1',
    isAffiliate: true,
    affiliateSource: 'Amazon',
    affiliateUrl: 'https://amazon.com',
    createdAt: Date.now(),
  },
  {
    id: 'm3',
    title: 'Men\'s Premium Leather Jacket',
    description: 'Stylish and durable leather jacket for men.',
    price: 8500,
    currency: 'BDT',
    image: 'https://picsum.photos/seed/jacket/800/800',
    category: 'Fashion',
    sellerId: 'daraz_1',
    isAffiliate: true,
    affiliateSource: 'Daraz',
    affiliateUrl: 'https://daraz.com.bd',
    createdAt: Date.now(),
  },
  {
    id: 'm4',
    title: 'Mechanical Gaming Keyboard',
    description: 'RGB backlit mechanical keyboard with blue switches.',
    price: 45,
    currency: 'USD',
    image: 'https://picsum.photos/seed/keyboard/800/800',
    category: 'Electronics',
    sellerId: 'aliexpress_1',
    isAffiliate: true,
    affiliateSource: 'AliExpress',
    affiliateUrl: 'https://aliexpress.com',
    createdAt: Date.now(),
  },
  {
    id: 'm5',
    title: 'Handmade Ceramic Vase',
    description: 'Beautifully crafted ceramic vase for home decor.',
    price: 2500,
    currency: 'BDT',
    image: 'https://picsum.photos/seed/vase/800/800',
    category: 'Home',
    sellerId: 'local_2',
    isAffiliate: false,
    createdAt: Date.now(),
  },
  {
    id: 'm6',
    title: 'Wireless Noise Cancelling Headphones',
    description: 'Top-tier sound quality with active noise cancellation.',
    price: 349,
    currency: 'USD',
    image: 'https://picsum.photos/seed/headphones/800/800',
    category: 'Electronics',
    sellerId: 'amazon_2',
    isAffiliate: true,
    affiliateSource: 'Amazon',
    affiliateUrl: 'https://amazon.com',
    createdAt: Date.now(),
  },
];

const HomePage = () => {
  const { t } = useMarket();
  const [activeCategory, setActiveCategory] = useState('All');
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, 'products'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: Product[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Product);
      });
      // Merge with mock products if empty
      setProducts(items.length > 0 ? items : MOCK_PRODUCTS);
    }, (error) => {
      console.warn('Firestore fetch failed, using mock data:', error);
      setProducts(MOCK_PRODUCTS);
    });

    return () => unsubscribe();
  }, []);

  const filteredProducts = activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar / Stats */}
        <aside className="lg:col-span-1 space-y-6 order-2 lg:order-1">
          <MarketStats />
          
          <div className="bg-muted/50 rounded-xl p-6 border">
            <h3 className="font-bold mb-4">{t('local_market')}</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Support local sellers and get fast delivery within your region.
            </p>
            <Button variant="outline" className="w-full">Browse Local</Button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-3 order-1 lg:order-2">
          {/* Hero Banner */}
          <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden mb-8 bg-gradient-to-r from-primary to-blue-600 flex items-center px-8 md:px-16">
            <div className="relative z-10 max-w-lg text-white">
              <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
                Global Shopping, <br />Local Ease.
              </h1>
              <p className="text-lg opacity-90 mb-6">
                Discover millions of products from local sellers and global giants like Amazon & Daraz.
              </p>
              <Button size="lg" variant="secondary" className="font-bold">
                Shop Now
              </Button>
            </div>
            <div className="absolute right-0 top-0 h-full w-1/2 bg-[url('https://picsum.photos/seed/shopping/800/800')] bg-cover bg-center opacity-30 mix-blend-overlay" />
          </div>

          {/* Categories Tabs */}
          <div className="mb-8">
            <ScrollArea className="w-full whitespace-nowrap pb-4">
              <div className="flex gap-2">
                <Button 
                  variant={activeCategory === 'All' ? 'default' : 'outline'}
                  onClick={() => setActiveCategory('All')}
                  className="rounded-full"
                >
                  {t('all_categories')}
                </Button>
                {CATEGORIES.map(cat => (
                  <Button 
                    key={cat}
                    variant={activeCategory === cat ? 'default' : 'outline'}
                    onClick={() => setActiveCategory(cat)}
                    className="rounded-full"
                  >
                    {cat}
                  </Button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!user) return <Navigate to="/" />;
  return <>{children}</>;
};

export default function App() {
  return (
    <MarketProvider>
      <Router>
        <div className="min-h-screen bg-background font-sans antialiased">
          <Header />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <SellerDashboard />
              </ProtectedRoute>
            } />
          </Routes>
          
          <footer className="border-t py-12 bg-muted/30 mt-12">
            <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary rounded flex items-center justify-center text-white font-bold">E</div>
                  <span className="font-bold text-lg">Easy Too</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  The ultimate global marketplace connecting you to local sellers and international partners.
                </p>
              </div>
              <div>
                <h4 className="font-bold mb-4">Marketplace</h4>
                <ul className="text-sm space-y-2 text-muted-foreground">
                  <li>Local Sellers</li>
                  <li>Amazon Global</li>
                  <li>Daraz Deals</li>
                  <li>AliExpress Direct</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4">Support</h4>
                <ul className="text-sm space-y-2 text-muted-foreground">
                  <li>Help Center</li>
                  <li>Contact Us</li>
                  <li>Shipping Info</li>
                  <li>Returns</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4">Newsletter</h4>
                <p className="text-sm text-muted-foreground mb-4">Get the latest deals and updates.</p>
                <div className="flex gap-2">
                  <input className="bg-background border rounded px-3 py-2 text-sm flex-1" placeholder="Email" />
                  <Button size="sm">Join</Button>
                </div>
              </div>
            </div>
            <div className="container mx-auto px-4 mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
              © 2026 Easy Too Marketplace. All rights reserved.
            </div>
          </footer>
        </div>
      </Router>
    </MarketProvider>
  );
}


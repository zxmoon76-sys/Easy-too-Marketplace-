import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { useAuth } from '../AuthContext';
import { useMarket } from '../MarketContext';
import { Product } from '../types';
import { CATEGORIES, CURRENCIES, PARTNERS } from '../constants';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Plus, Package, ExternalLink, Trash2 } from 'lucide-react';

export const SellerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t, formatPrice } = useMarket();
  const [products, setProducts] = useState<Product[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    title: '',
    description: '',
    price: 0,
    currency: 'USD',
    category: CATEGORIES[0],
    isAffiliate: false,
    image: 'https://picsum.photos/seed/new/800/800'
  });

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'products'),
      where('sellerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: Product[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(items);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'products');
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const productData = {
        ...newProduct,
        sellerId: user.uid,
        createdAt: Date.now(),
      };
      await addDoc(collection(db, 'products'), productData);
      setIsAdding(false);
      setNewProduct({
        title: '',
        description: '',
        price: 0,
        currency: 'USD',
        category: CATEGORIES[0],
        isAffiliate: false,
        image: 'https://picsum.photos/seed/new/800/800'
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'products');
    }
  };

  if (!user) return <div className="p-8 text-center">Please login to access the dashboard.</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black">{t('seller_dashboard')}</h1>
          <p className="text-muted-foreground">Manage your listings and track performance.</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} className="gap-2">
          <Plus className="h-4 w-4" />
          {isAdding ? 'Cancel' : t('sell')}
        </Button>
      </div>

      {isAdding && (
        <Card className="mb-8 border-primary/20 shadow-lg">
          <CardHeader>
            <CardTitle>List a New Item</CardTitle>
            <CardDescription>Fill in the details to list your product on the marketplace.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold">Product Title</label>
                  <Input 
                    required 
                    value={newProduct.title} 
                    onChange={e => setNewProduct({...newProduct, title: e.target.value})} 
                    placeholder="e.g. iPhone 15 Pro"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold">Category</label>
                  <Select 
                    value={newProduct.category} 
                    onValueChange={val => setNewProduct({...newProduct, category: val})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold">Price</label>
                    <Input 
                      type="number" 
                      required 
                      value={newProduct.price} 
                      onChange={e => setNewProduct({...newProduct, price: parseFloat(e.target.value)})} 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold">Currency</label>
                    <Select 
                      value={newProduct.currency} 
                      onValueChange={(val: any) => setNewProduct({...newProduct, currency: val})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map(cur => (
                          <SelectItem key={cur.code} value={cur.code}>{cur.code}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold">Product Type</label>
                  <div className="flex gap-4">
                    <Button 
                      type="button"
                      variant={!newProduct.isAffiliate ? 'default' : 'outline'}
                      onClick={() => setNewProduct({...newProduct, isAffiliate: false})}
                      className="flex-1"
                    >
                      Local Item
                    </Button>
                    <Button 
                      type="button"
                      variant={newProduct.isAffiliate ? 'default' : 'outline'}
                      onClick={() => setNewProduct({...newProduct, isAffiliate: true})}
                      className="flex-1"
                    >
                      Affiliate Item
                    </Button>
                  </div>
                </div>

                {newProduct.isAffiliate && (
                  <div className="space-y-4 p-4 bg-muted rounded-lg border">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Partner Source</label>
                      <Select 
                        value={newProduct.affiliateSource} 
                        onValueChange={(val: any) => setNewProduct({...newProduct, affiliateSource: val})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Partner" />
                        </SelectTrigger>
                        <SelectContent>
                          {PARTNERS.map(p => (
                            <SelectItem key={p} value={p}>{p}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Affiliate URL</label>
                      <Input 
                        required 
                        value={newProduct.affiliateUrl} 
                        onChange={e => setNewProduct({...newProduct, affiliateUrl: e.target.value})} 
                        placeholder="https://amazon.com/..."
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-bold">Image URL</label>
                  <Input 
                    value={newProduct.image} 
                    onChange={e => setNewProduct({...newProduct, image: e.target.value})} 
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <Button type="submit" className="w-full h-12 text-lg font-bold">List Product</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Package className="h-5 w-5 text-primary" />
          Your Active Listings ({products.length})
        </h2>
        
        {products.length === 0 ? (
          <div className="p-12 border-2 border-dashed rounded-2xl text-center text-muted-foreground">
            No products listed yet. Start selling today!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {products.map(product => (
              <Card key={product.id} className="flex flex-col">
                <div className="aspect-video relative overflow-hidden rounded-t-lg">
                  <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
                  {product.isAffiliate && (
                    <Badge className="absolute top-2 right-2 bg-orange-500">{product.affiliateSource}</Badge>
                  )}
                </div>
                <CardContent className="p-4 flex-1">
                  <h3 className="font-bold line-clamp-1">{product.title}</h3>
                  <p className="text-primary font-black">{formatPrice(product.price, product.currency)}</p>
                  <p className="text-xs text-muted-foreground mt-2">Listed on: {new Date(product.createdAt).toLocaleDateString()}</p>
                </CardContent>
                <Separator />
                <div className="p-2 flex gap-2">
                  <Button variant="ghost" size="sm" className="flex-1 gap-2">
                    <ExternalLink className="h-3 w-3" />
                    View
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

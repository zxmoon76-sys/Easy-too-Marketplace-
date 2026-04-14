import React from 'react';
import { ExternalLink, ShoppingCart, MessageCircle } from 'lucide-react';
import { Product } from '../types';
import { useMarket } from '../MarketContext';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter, CardHeader } from './ui/card';
import { Badge } from './ui/badge';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { formatPrice, t } = useMarket();

  return (
    <Card className="overflow-hidden group transition-all hover:shadow-lg">
      <CardHeader className="p-0 relative aspect-square overflow-hidden">
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        {product.isAffiliate && (
          <Badge className="absolute top-2 right-2 bg-orange-500 hover:bg-orange-600">
            {product.affiliateSource}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="p-4">
        <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">
          {product.category}
        </div>
        <h3 className="font-bold text-lg line-clamp-1 mb-1">{product.title}</h3>
        <p className="text-2xl font-black text-primary">
          {formatPrice(product.price, product.currency)}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex gap-2">
        {product.isAffiliate ? (
          <Button 
            className="w-full bg-orange-500 hover:bg-orange-600 gap-2"
            onClick={() => window.open(product.affiliateUrl, '_blank')}
          >
            <ExternalLink className="h-4 w-4" />
            {t('buy_partner')}
          </Button>
        ) : (
          <>
            <Button className="flex-1 gap-2">
              <ShoppingCart className="h-4 w-4" />
              Buy
            </Button>
            <Button variant="outline" size="icon">
              <MessageCircle className="h-4 w-4" />
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
};

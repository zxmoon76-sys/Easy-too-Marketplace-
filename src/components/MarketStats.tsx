import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';
import { useMarket } from '../MarketContext';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export const MarketStats: React.FC = () => {
  const { t } = useMarket();
  const [stocks, setStocks] = useState<StockData[]>([
    { symbol: 'AMZN', name: 'Amazon', price: 178.22, change: 1.45, changePercent: 0.82 },
    { symbol: 'BABA', name: 'Alibaba', price: 72.45, change: -0.32, changePercent: -0.44 },
    { symbol: 'WMT', name: 'Walmart', price: 60.12, change: 0.88, changePercent: 1.48 },
  ]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setStocks(prev => prev.map(stock => {
        const volatility = 0.002;
        const change = stock.price * (Math.random() * volatility * 2 - volatility);
        const newPrice = stock.price + change;
        return {
          ...stock,
          price: newPrice,
          change: change,
          changePercent: (change / stock.price) * 100
        };
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          {t('market_stats')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {stocks.map((stock) => (
          <div key={stock.symbol} className="flex items-center justify-between">
            <div>
              <p className="font-bold text-sm">{stock.symbol}</p>
              <p className="text-xs text-muted-foreground">{stock.name}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-sm font-bold">${stock.price.toFixed(2)}</p>
              <div className={`flex items-center justify-end text-xs font-medium ${stock.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {stock.change >= 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                {Math.abs(stock.changePercent).toFixed(2)}%
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

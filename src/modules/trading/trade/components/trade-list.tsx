// @/modules/trading/trade/components/trade-list.tsx

'use client';

import type { TradeSale } from '@/modules/trading/trade-sale/schemas/trade-sale.schema';
import { TradeItem } from '@/modules/trading/trade/components/trade-item';
import type { Trade } from '@/modules/trading/trade/schemas/trade.schema';
import type { TradingCurrency } from '@/modules/trading/utils/currency-conversion';

type TradeListProps = {
  trades: Trade[];
  onEdit: (trade: Trade) => void;
  onDelete: (trade: Trade) => void;
  onSell: (trade: Trade) => void;
  onEditSale: (
    trade: Trade,
    sale: TradeSale,
  ) => void;
  onDeleteSale: (
    trade: Trade,
    sale: TradeSale,
  ) => void;
  showSalesHistory?: boolean;
  displayCurrency: TradingCurrency;
  usdMxnRate: number | null;
};

export function TradeList({
  trades,
  onEdit,
  onDelete,
  onSell,
  onEditSale,
  onDeleteSale,
  showSalesHistory = true,
  displayCurrency,
  usdMxnRate,
}: TradeListProps) {
  return (
    <div className="grid w-full min-w-0 gap-6">
      {trades.map((trade) => (
        <TradeItem
          key={trade.tradeId}
          trade={trade}
          onEdit={onEdit}
          onDelete={onDelete}
          onSell={onSell}
          onEditSale={onEditSale}
          onDeleteSale={onDeleteSale}
          showSalesHistory={showSalesHistory}
          displayCurrency={displayCurrency}
          usdMxnRate={usdMxnRate}
        />
      ))}
    </div>
  );
}

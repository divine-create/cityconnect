'use client';

import { ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { formatCurrency } from '@/lib/utils';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

interface CartDrawerProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onUpdateNotes?: (id: string, notes: string) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({ items, onUpdateQuantity, onUpdateNotes, onRemove, onCheckout }: CartDrawerProps) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <div className="fixed bottom-6 right-6 z-40">
          {count > 0 && (
            <Button
              size="lg"
              variant="green"
              className="h-14 gap-2 rounded-2xl px-6 shadow-lg shadow-[#0f9b58]/30 transition active:scale-95"
            >
              <ShoppingCart className="h-5 w-5" />
              <span>{count} items</span>
              <span className="opacity-60">·</span>
              <span>{formatCurrency(total)}</span>
            </Button>
          )}
        </div>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full max-w-sm flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 text-[#1a1a2e]">
            <ShoppingCart className="h-5 w-5 text-[#0f9b58]" />
            Your Cart
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-auto py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-16 text-center">
              <div className="mb-3 text-5xl">🛒</div>
              <p className="font-medium text-gray-900">Your cart is empty</p>
              <p className="mt-1 text-sm text-gray-500">Add items to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="rounded-xl border bg-white p-3">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{formatCurrency(item.price)}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 active:scale-95"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 active:scale-95"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => onRemove(item.id)}
                      className="text-gray-300 transition-colors hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {onUpdateNotes && (
                    <input
                      value={item.notes ?? ''}
                      onChange={(e) => onUpdateNotes(item.id, e.target.value)}
                      placeholder="Special instructions (e.g. extra pepper, no onions)"
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs outline-none transition focus:border-[#0f9b58] focus:bg-white focus:ring-1 focus:ring-[#0f9b58]/20 placeholder:text-gray-400"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t pt-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-medium text-gray-600">Total</span>
              <span className="text-lg font-bold text-[#1a1a2e]">{formatCurrency(total)}</span>
            </div>
            <Button className="w-full" variant="green" size="lg" onClick={onCheckout}>
              Checkout
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

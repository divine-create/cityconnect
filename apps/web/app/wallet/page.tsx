'use client';

import { useQuery } from '@tanstack/react-query';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Plus, Send } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { paymentsApi } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

function WalletContent() {
  const { data: wallet, isLoading: loadingWallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: paymentsApi.getWallet,
  });

  const { data: transactions = [], isLoading: loadingTx } = useQuery({
    queryKey: ['transactions'],
    queryFn: paymentsApi.getTransactions,
  });

  const TRANSACTION_TYPE_CONFIG: Record<string, { label: string; icon: typeof ArrowUpRight; colorClass: string; sign: string }> = {
    CREDIT: { label: 'Credit', icon: ArrowDownLeft, colorClass: 'text-[#0f9b58]', sign: '+' },
    DEBIT: { label: 'Debit', icon: ArrowUpRight, colorClass: 'text-red-500', sign: '-' },
    TRANSFER: { label: 'Transfer', icon: Send, colorClass: 'text-blue-500', sign: '-' },
    FUND: { label: 'Top Up', icon: ArrowDownLeft, colorClass: 'text-[#0f9b58]', sign: '+' },
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-[#1a1a2e]">👛 My Wallet</h1>

      {/* Balance card */}
      <Card className="mb-6 bg-gradient-to-br from-brand-navy to-brand-dark text-white">
        <CardContent className="p-8">
          <div className="mb-1 flex items-center gap-2 text-white/70">
            <WalletIcon className="h-5 w-5" />
            <span className="text-sm">Available Balance</span>
          </div>
          {loadingWallet ? (
            <Skeleton className="mb-4 h-10 w-48 bg-white/20" />
          ) : (
            <p className="mb-6 text-4xl font-bold">
              {wallet ? formatCurrency(wallet.balance) : '₦0'}
            </p>
          )}
          <div className="flex gap-3">
            <Button variant="green" size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Add Money
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-white/30 text-white hover:bg-white/10"
            >
              <Send className="h-4 w-4" />
              Send Money
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingTx ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">No transactions yet.</p>
          ) : (
            <div className="divide-y">
              {transactions.map((tx) => {
                const config = TRANSACTION_TYPE_CONFIG[tx.type] ?? TRANSACTION_TYPE_CONFIG.CREDIT;
                const Icon = config.icon;
                return (
                  <div key={tx.id} className="flex items-center gap-3 py-3">
                    <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted', config.colorClass)}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{tx.description}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(tx.createdAt)}</p>
                    </div>
                    <p className={cn('font-semibold', config.colorClass)}>
                      {config.sign}{formatCurrency(tx.amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function WalletPage() {
  return (
    <ProtectedRoute>
      <WalletContent />
    </ProtectedRoute>
  );
}

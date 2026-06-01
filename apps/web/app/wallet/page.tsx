'use client';

import { useState, useEffect, Suspense } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Plus, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { paymentsApi } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

const TRANSACTION_TYPE_CONFIG: Record<string, { label: string; icon: typeof ArrowUpRight; colorClass: string; sign: string }> = {
  CREDIT: { label: 'Credit', icon: ArrowDownLeft, colorClass: 'text-[#0f9b58]', sign: '+' },
  DEBIT: { label: 'Debit', icon: ArrowUpRight, colorClass: 'text-red-500', sign: '-' },
  TRANSFER: { label: 'Transfer', icon: Send, colorClass: 'text-blue-500', sign: '-' },
  FUND: { label: 'Top Up', icon: ArrowDownLeft, colorClass: 'text-[#0f9b58]', sign: '+' },
};

function WalletVerifier() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  useEffect(() => {
    const reference = searchParams.get('reference');
    if (!reference) return;

    // Remove the reference from the URL without a re-render loop
    const url = new URL(window.location.href);
    url.searchParams.delete('reference');
    window.history.replaceState({}, '', url.toString());

    (async () => {
      const verifyToast = toast.loading('Verifying top-up…');
      try {
        await paymentsApi.verifyPayment(reference);
        toast.success('Top-up successful! Your wallet has been credited.', { id: verifyToast });
        queryClient.invalidateQueries({ queryKey: ['wallet'] });
        queryClient.invalidateQueries({ queryKey: ['transactions'] });
      } catch {
        toast.error('Could not verify payment. Contact support if funds were deducted.', { id: verifyToast });
      }
    })();
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

function WalletContent() {
  const queryClient = useQueryClient();
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [funding, setFunding] = useState(false);

  const { data: wallet, isLoading: loadingWallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: paymentsApi.getWallet,
  });

  const { data: transactions = [], isLoading: loadingTx } = useQuery({
    queryKey: ['transactions'],
    queryFn: paymentsApi.getTransactions,
  });

  const handleTopUp = async () => {
    const amt = Number(amount);
    if (!amt || amt < 500) {
      toast.error('Minimum top-up amount is ₦500');
      return;
    }
    setFunding(true);
    try {
      const callbackUrl = window.location.href.split('?')[0];
      const res = await paymentsApi.fundWallet(amt, callbackUrl);
      if (res.authorization_url) {
        window.location.href = res.authorization_url;
      } else {
        toast.error('Could not initiate payment. Please try again.');
        setFunding(false);
      }
    } catch {
      toast.error('Failed to initiate top-up. Please try again.');
      setFunding(false);
    }
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <Suspense>
        <WalletVerifier />
      </Suspense>

      <h1 className="mb-6 text-2xl font-bold text-[#1a1a2e]">My Wallet</h1>

      {/* Balance card */}
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-[#1a1a2e] p-8 text-white shadow-xl">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#0f9b58]/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />
        </div>
        <div className="relative">
          <div className="mb-2 flex items-center gap-2 text-white/70">
            <WalletIcon className="h-5 w-5" />
            <span className="text-sm">Available Balance</span>
          </div>
          {loadingWallet ? (
            <Skeleton className="mb-6 h-12 w-48 bg-white/20" />
          ) : (
            <p className="mb-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              {wallet ? formatCurrency(wallet.balance) : '₦0'}
            </p>
          )}
          <div className="flex gap-3">
            <button
              onClick={() => setTopUpOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f9b58] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#0f9b58]/30 transition hover:bg-[#0e8a4f] active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Add Money
            </button>
            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-95"
            >
              <Send className="h-4 w-4" />
              Send Money
            </button>
          </div>
        </div>
      </div>

      {/* Transactions */}
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="border-b px-5 py-4">
          <h2 className="text-base font-semibold text-[#1a1a2e]">Transaction History</h2>
        </div>
        <div className="px-5 py-2">
          {loadingTx ? (
            <div className="space-y-4 py-3">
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
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
              <div className="mb-3 text-4xl">🧾</div>
              <p className="font-medium text-gray-900">No transactions yet</p>
              <p className="mt-1 text-sm text-gray-500">Top up your wallet to get started</p>
            </div>
          ) : (
            <div className="divide-y">
              {transactions.map((tx) => {
                const config = TRANSACTION_TYPE_CONFIG[tx.type] ?? TRANSACTION_TYPE_CONFIG.CREDIT;
                const Icon = config.icon;
                return (
                  <div key={tx.id} className="flex items-center gap-3 py-3.5">
                    <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-50', config.colorClass)}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">{tx.description}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(tx.createdAt)}</p>
                    </div>
                    <span className={cn('font-semibold tabular-nums', config.colorClass)}>
                      {config.sign}{formatCurrency(tx.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Top-up modal */}
      <Dialog open={topUpOpen} onOpenChange={setTopUpOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Money to Wallet</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="topup-amount">Amount (₦)</Label>
              <Input
                id="topup-amount"
                type="number"
                min={500}
                step={100}
                placeholder="Minimum ₦500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleTopUp()}
                disabled={funding}
              />
              <p className="text-xs text-muted-foreground">
                Minimum top-up: ₦500. You will be redirected to Paystack to complete payment.
              </p>
            </div>

            {/* Quick amounts */}
            <div className="flex flex-wrap gap-2">
              {[1000, 2000, 5000, 10000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className={cn(
                    'rounded-full border px-3 py-1 text-sm transition-colors',
                    amount === String(preset)
                      ? 'border-[#0f9b58] bg-[#0f9b58] text-white'
                      : 'border-gray-200 hover:border-[#0f9b58] hover:text-[#0f9b58]',
                  )}
                >
                  {formatCurrency(preset)}
                </button>
              ))}
            </div>

            <Button
              className="w-full"
              variant="green"
              onClick={handleTopUp}
              disabled={funding || !amount}
            >
              {funding ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Redirecting to Paystack…
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Pay {amount ? formatCurrency(Number(amount)) : ''}
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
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

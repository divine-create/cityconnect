'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Phone,
  Wallet,
  ShoppingBag,
  LogOut,
  Edit2,
  Check,
  X,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { authApi, paymentsApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { getSavedAddresses, saveAddress, removeAddress, type SavedAddress } from '@/lib/userPrefs';

function ProfileContent() {
  const { user: authUser, logout } = useAuth();
  const queryClient = useQueryClient();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [newAddress, setNewAddress] = useState('');
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    setAddresses(getSavedAddresses());
  }, []);

  const addAddress = () => {
    const trimmed = newAddress.trim();
    if (!trimmed) return;
    setAddresses(saveAddress(trimmed, newNote));
    setNewAddress('');
    setNewNote('');
    toast.success('Address saved');
  };

  const deleteAddress = (addr: string) => {
    setAddresses(removeAddress(addr));
  };

  const { data: me, isLoading: loadingMe } = useQuery({
    queryKey: ['me'],
    queryFn: authApi.getMe,
  });

  const { data: wallet, isLoading: loadingWallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: paymentsApi.getWallet,
  });

  const { data: transactions = [], isLoading: loadingTx } = useQuery({
    queryKey: ['transactions'],
    queryFn: paymentsApi.getTransactions,
  });

  const updateMeMutation = useMutation({
    mutationFn: (name: string) => authApi.updateMe(name),
    onSuccess: (updated) => {
      queryClient.setQueryData(['me'], updated);
      toast.success('Name updated!');
      setEditingName(false);
    },
    onError: () => toast.error('Failed to update name.'),
  });

  const startEditing = () => {
    setNameInput(me?.name ?? '');
    setEditingName(true);
  };

  const cancelEditing = () => {
    setEditingName(false);
    setNameInput('');
  };

  const saveName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      toast.error('Name cannot be empty');
      return;
    }
    updateMeMutation.mutate(trimmed);
  };

  // Total orders = CREDIT transactions (rough proxy from wallet tx count)
  const creditCount = transactions.filter((t) => t.type === 'DEBIT').length;

  const phone = me?.phone ?? authUser?.phone ?? '—';
  const displayName = me?.name ?? authUser?.name ?? null;
  const initials = displayName
    ? displayName.slice(0, 2).toUpperCase()
    : phone.slice(-2);

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-[#1a1a2e]">My Profile</h1>

      {/* Avatar + name */}
      <div className="relative mb-6 overflow-hidden rounded-2xl border bg-white p-6 shadow-sm">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#0f9b58]/5 blur-2xl" />
        <div className="relative flex items-center gap-4">
            <Avatar className="h-16 w-16 ring-2 ring-[#0f9b58]/20 ring-offset-2">
              <AvatarFallback className="bg-[#0f9b58] text-xl font-bold text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              {loadingMe ? (
                <>
                  <Skeleton className="mb-1 h-5 w-32" />
                  <Skeleton className="h-4 w-24" />
                </>
              ) : (
                <>
                  {editingName ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="Your name"
                        className="h-8 max-w-xs"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveName();
                          if (e.key === 'Escape') cancelEditing();
                        }}
                        autoFocus
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-[#0f9b58]"
                        onClick={saveName}
                        disabled={updateMeMutation.isPending}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-red-500"
                        onClick={cancelEditing}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-semibold">
                        {displayName ?? 'Add your name'}
                      </p>
                      <button
                        onClick={startEditing}
                        className="text-muted-foreground hover:text-[#0f9b58]"
                        aria-label="Edit name"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  <p className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />
                    {phone}
                  </p>
                </>
              )}
            </div>
          </div>
      </div>

      {/* Stats row */}
      <div className="mb-6 grid grid-cols-2 gap-4">
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="mb-1.5 flex items-center gap-2 text-gray-500">
              <Wallet className="h-4 w-4" />
              <span className="text-xs">Wallet Balance</span>
            </div>
            {loadingWallet ? (
              <Skeleton className="h-7 w-24" />
            ) : (
              <p className="text-xl font-bold text-[#0f9b58]">
                {wallet ? formatCurrency(wallet.balance) : '₦0'}
              </p>
            )}
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="mb-1.5 flex items-center gap-2 text-gray-500">
              <ShoppingBag className="h-4 w-4" />
              <span className="text-xs">Transactions</span>
            </div>
            {loadingTx ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <p className="text-xl font-bold text-[#1a1a2e]">{creditCount}</p>
            )}
        </div>
      </div>

      {/* Quick links */}
      <div className="mb-6 overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="border-b px-5 py-4">
          <h2 className="text-base font-semibold text-[#1a1a2e]">Quick Links</h2>
        </div>
        <div className="space-y-1 p-2">
          <Link
            href="/wallet"
            className="group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-[#0f9b58]/5 hover:text-[#0f9b58]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f9b58]/10 text-[#0f9b58]">
              <Wallet className="h-4 w-4" />
            </span>
            Wallet &amp; Transactions
          </Link>
          <Link
            href="/orders"
            className="group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-[#0f9b58]/5 hover:text-[#0f9b58]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f9b58]/10 text-[#0f9b58]">
              <ShoppingBag className="h-4 w-4" />
            </span>
            My Orders
          </Link>
        </div>
      </div>

      {/* Saved addresses */}
      <div className="mb-6 overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b px-5 py-4">
          <MapPin className="h-4 w-4 text-[#0f9b58]" />
          <h2 className="text-base font-semibold text-[#1a1a2e]">Saved Addresses</h2>
        </div>
        <div className="p-4">
          {addresses.length === 0 ? (
            <p className="mb-3 text-sm text-gray-400">
              No saved addresses yet. Addresses you order to are saved here for faster checkout.
            </p>
          ) : (
            <ul className="mb-3 space-y-2">
              {addresses.map((addr) => (
                <li
                  key={addr.address}
                  className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2.5"
                >
                  <span className="flex min-w-0 items-start gap-2 text-sm text-gray-700">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
                    <span className="min-w-0">
                      <span className="block truncate">{addr.address}</span>
                      {addr.note && <span className="block truncate text-xs text-gray-400">📝 {addr.note}</span>}
                    </span>
                  </span>
                  <button
                    onClick={() => deleteAddress(addr.address)}
                    className="shrink-0 text-gray-400 transition hover:text-red-500"
                    aria-label="Remove address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Input
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                placeholder="Add a delivery address"
                className="h-10 rounded-xl"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addAddress();
                }}
              />
              <Button
                size="icon"
                variant="green"
                className="h-10 w-10 shrink-0 rounded-xl"
                onClick={addAddress}
                aria-label="Save address"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <Input
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Note for the rider (optional) — e.g. Gate code 1234, ring left bell"
              className="h-10 rounded-xl"
              onKeyDown={(e) => {
                if (e.key === 'Enter') addAddress();
              }}
            />
          </div>
        </div>
      </div>

      {/* Sign out */}
      <button
        onClick={logout}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 active:scale-95"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}

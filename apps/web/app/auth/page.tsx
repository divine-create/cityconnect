'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Phone, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { OtpInput } from '@/components/OtpInput';
import { authApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

export default function AuthPage() {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const { login, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) router.push('/');
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const normalizePhone = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('234')) return `+${digits}`;
    if (digits.startsWith('0')) return `+234${digits.slice(1)}`;
    return `+234${digits}`;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    try {
      await authApi.sendOtp(normalizePhone(phone));
      toast.success('OTP sent! Check your phone.');
      setStep('otp');
      setCountdown(600);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error?.response?.data?.message ?? 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) return;
    setLoading(true);
    try {
      await login(normalizePhone(phone), otp);
      toast.success('Welcome to CityConnect!');
      router.push('/');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error?.response?.data?.message ?? 'Invalid OTP. Please try again.');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const formatCountdown = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-gradient-to-br from-brand-navy/5 to-brand-green/5 px-4 py-12">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1a1a2e]">
            <span className="text-2xl font-black text-white">CC</span>
          </div>
          <CardTitle className="text-2xl">
            {step === 'phone' ? 'Sign in to CityConnect' : 'Verify your number'}
          </CardTitle>
          <CardDescription>
            {step === 'phone'
              ? 'Enter your Nigerian phone number to continue'
              : `Enter the 6-digit OTP sent to ${normalizePhone(phone)}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone number</Label>
                <div className="flex gap-2">
                  <div className="flex h-10 items-center rounded-md border border-input bg-muted px-3 text-sm font-medium">
                    🇳🇬 +234
                  </div>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="080 1234 5678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={loading}
                    required
                    className="flex-1"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" variant="green" size="lg" disabled={loading}>
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Phone className="mr-2 h-4 w-4" />
                )}
                Send OTP
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="space-y-3">
                <Label>Enter OTP</Label>
                <div className="flex justify-center">
                  <OtpInput value={otp} onChange={setOtp} disabled={loading} />
                </div>
                {countdown > 0 ? (
                  <p className="text-center text-sm text-muted-foreground">
                    OTP expires in{' '}
                    <span className="font-medium text-[#0f9b58]">{formatCountdown(countdown)}</span>
                  </p>
                ) : (
                  <p className="text-center text-sm text-red-500">OTP expired</p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full"
                variant="green"
                size="lg"
                disabled={loading || otp.length < 6}
              >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Verify
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <button
                type="button"
                onClick={() => { setStep('phone'); setOtp(''); }}
                className="w-full text-center text-sm text-muted-foreground hover:text-foreground"
              >
                ← Change phone number
              </button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

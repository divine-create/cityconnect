'use client';

import { useState, useEffect, useRef } from 'react';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Phone, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { OtpInput } from '@/components/OtpInput';
import { authApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (res: { credential: string }) => void;
      }) => void;
      renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
};

export default function AuthPage() {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const { login, loginWithGoogle, isAuthenticated } = useAuth();
  const router = useRouter();

  const googleBtnRef = useRef<HTMLDivElement>(null);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (isAuthenticated) router.push('/');
  }, [isAuthenticated, router]);

  // Initialise Google Identity Services and render its button. The credential
  // it returns is a Google ID token, which the API verifies server-side.
  const initGoogle = () => {
    const g = (window as unknown as { google?: GoogleIdentity }).google;
    if (!g || !googleClientId || !googleBtnRef.current) return;
    g.accounts.id.initialize({
      client_id: googleClientId,
      callback: async ({ credential }: { credential: string }) => {
        setLoading(true);
        try {
          await loginWithGoogle(credential);
          toast.success('Welcome to CityConnect!');
          router.push('/');
        } catch (err: unknown) {
          const error = err as { response?: { data?: { message?: string } } };
          toast.error(error?.response?.data?.message ?? 'Google sign-in failed');
        } finally {
          setLoading(false);
        }
      },
    });
    g.accounts.id.renderButton(googleBtnRef.current, {
      theme: 'outline',
      size: 'large',
      width: 320,
      text: 'continue_with',
    });
  };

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
    <div className="flex min-h-[calc(100vh-4rem)]">
      {googleClientId && (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onLoad={initGoogle}
        />
      )}
      {/* Left — brand panel (desktop only) */}
      <div className="relative hidden w-1/2 overflow-hidden bg-[#1a1a2e] lg:block">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-[#0f9b58]/15 blur-3xl" />
          <div className="absolute -bottom-10 right-0 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        </div>
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f9b58]">
              <span className="text-sm font-black text-white">CC</span>
            </div>
            <span className="text-lg font-bold text-white">CityConnect</span>
          </div>

          <div>
            <h2 className="mb-4 text-4xl font-extrabold leading-tight text-white">
              Your city,{' '}
              <span className="bg-gradient-to-r from-[#0f9b58] to-emerald-400 bg-clip-text text-transparent">
                one app
              </span>
            </h2>
            <p className="max-w-sm text-white/60">
              Food, healthcare, housing, events — and one wallet to pay for all of it.
            </p>
            <div className="mt-8 space-y-3">
              {['Order food & track delivery live', 'Buy event tickets with QR entry', 'Find homes & message landlords'].map((t) => (
                <div key={t} className="flex items-center gap-3 text-sm text-white/70">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0f9b58]/20 text-[#0f9b58]">✓</span>
                  {t}
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-white/40">Live in Yaba · Expanding across Lagos soon</p>
        </div>
      </div>

      {/* Right — form panel */}
      <div className="flex w-full items-center justify-center px-4 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1a1a2e]">
              <span className="text-xl font-black text-white">CC</span>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[#1a1a2e]">
              {step === 'phone' ? 'Welcome back' : 'Verify your number'}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {step === 'phone'
                ? 'Enter your phone number to sign in or create an account'
                : `We sent a 6-digit code to ${normalizePhone(phone)}`}
            </p>
          </div>

          {step === 'phone' ? (
            <>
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
            {googleClientId && (
              <>
                <div className="my-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gray-200" />
                  <span className="text-xs font-medium text-gray-400">or</span>
                  <div className="h-px flex-1 bg-gray-200" />
                </div>
                <div ref={googleBtnRef} className="flex justify-center" />
              </>
            )}
            </>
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

          <p className="mt-8 text-center text-xs text-gray-400">
            By continuing you agree to CityConnect&apos;s Terms & Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}

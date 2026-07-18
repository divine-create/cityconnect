'use client';

import { useState } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import {
  restaurantApi,
  merchantApi,
  healthApi,
  housingApi,
  eventsApi,
  deliveryApi,
} from '@/lib/api';
import {
  BUSINESS_TYPES,
  BUSINESS_ROLES,
  addBusinessRole,
  type BusinessRole,
} from '@/lib/businessRoles';

const DISTRICT = process.env.NEXT_PUBLIC_DISTRICT_ID ?? 'yaba-lagos';

type Field = {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select';
  placeholder?: string;
  required?: boolean;
  options?: string[];
};

type FormConfig = {
  fields: Field[];
  submit: (v: Record<string, string>) => Promise<unknown>;
};

const FORMS: Record<BusinessRole, FormConfig> = {
  restaurant: {
    fields: [
      { name: 'name', label: 'Restaurant name', type: 'text', required: true, placeholder: 'Mama Lagos Kitchen' },
      { name: 'cuisine_type', label: 'Cuisine', type: 'text', placeholder: 'Nigerian, Continental…' },
      { name: 'address', label: 'Address', type: 'text', required: true, placeholder: '12 Herbert Macaulay Way, Yaba' },
      { name: 'prep_time_min', label: 'Average prep time (minutes)', type: 'number', placeholder: '25' },
    ],
    submit: (v) =>
      restaurantApi.registerRestaurant({
        name: v.name,
        cuisine_type: v.cuisine_type || '',
        address: v.address,
        district_id: DISTRICT,
        prep_time_min: v.prep_time_min ? Number(v.prep_time_min) : undefined,
      }),
  },
  merchant: {
    fields: [
      { name: 'name', label: 'Shop name', type: 'text', required: true, placeholder: 'Yaba Mega Mart' },
      { name: 'category', label: 'Category', type: 'select', required: true, options: ['SUPERMARKET', 'PHARMACY', 'CONVENIENCE_STORE', 'ELECTRONICS', 'FASHION', 'HARDWARE', 'BAKERY', 'OTHER'] },
      { name: 'address', label: 'Address', type: 'text', required: true, placeholder: '5 Commercial Ave, Yaba' },
    ],
    submit: (v) =>
      merchantApi.registerMerchant({
        name: v.name,
        category: v.category,
        address: v.address,
        district_id: DISTRICT,
      }),
  },
  clinic: {
    fields: [
      { name: 'name', label: 'Clinic name', type: 'text', required: true, placeholder: 'Yaba Family Clinic' },
      { name: 'type', label: 'Type', type: 'select', options: ['HOSPITAL', 'CLINIC', 'PHARMACY', 'LABORATORY', 'DENTAL', 'OPTICAL'] },
      { name: 'address', label: 'Address', type: 'text', required: true, placeholder: '20 Murtala Mohammed Way, Yaba' },
    ],
    submit: (v) =>
      healthApi.registerClinic({
        name: v.name,
        type: v.type || undefined,
        address: v.address,
        district_id: DISTRICT,
      }),
  },
  landlord: {
    fields: [
      { name: 'business_name', label: 'Business name (optional)', type: 'text', placeholder: 'e.g. Lekki Homes Ltd' },
    ],
    submit: (v) => housingApi.registerLandlord({ business_name: v.business_name || undefined }),
  },
  organiser: {
    fields: [
      { name: 'name', label: 'Organiser name', type: 'text', required: true, placeholder: 'Lagos Live Events' },
      { name: 'bio', label: 'Short bio (optional)', type: 'text', placeholder: 'What you organise' },
    ],
    submit: (v) => eventsApi.registerOrganiser({ name: v.name, bio: v.bio || undefined }),
  },
  rider: {
    fields: [
      { name: 'name', label: 'Full name', type: 'text', required: true, placeholder: 'Chidi Okeke' },
      { name: 'phone', label: 'Phone number', type: 'text', required: true, placeholder: '+234 801 234 5678' },
      { name: 'vehicle_type', label: 'Vehicle', type: 'select', required: true, options: ['MOTORCYCLE', 'BICYCLE', 'CAR', 'VAN'] },
    ],
    submit: (v) =>
      deliveryApi.registerRider({
        name: v.name,
        phone: v.phone,
        vehicle_type: v.vehicle_type || undefined,
        district_id: DISTRICT,
      }),
  },
};

function OnboardingForm() {
  const params = useParams<{ type: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const type = params.type as BusinessRole;

  const [values, setValues] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!BUSINESS_ROLES.includes(type)) {
    notFound();
  }

  const meta = BUSINESS_TYPES[type];
  const config = FORMS[type];

  const missingRequired = config.fields.some((f) => f.required && !values[f.name]?.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (missingRequired) {
      toast.error('Please fill in the required fields');
      return;
    }
    setSubmitting(true);
    try {
      await config.submit(values);
      addBusinessRole(type); // optimistic cache so the dashboard guard passes instantly
      queryClient.invalidateQueries({ queryKey: ['businessRoles'] }); // reconcile with server
      toast.success(`${meta.label} set up! Welcome aboard 🎉`);
      router.push(meta.dashboard);
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      const serverMsg = (err as { response?: { data?: { message?: string | string[] } } })?.response
        ?.data?.message;
      if (status === 409) {
        // Already onboarded for this role — send them to the existing dashboard.
        addBusinessRole(type);
        queryClient.invalidateQueries({ queryKey: ['businessRoles'] });
        toast(`You already have a ${meta.label.toLowerCase()} set up — opening your dashboard.`);
        router.push(meta.dashboard);
      } else {
        const msg = Array.isArray(serverMsg) ? serverMsg.join(', ') : serverMsg;
        toast.error(msg || 'Could not complete setup. Please check your details and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-lg px-4 py-10">
      <button
        onClick={() => router.push('/business')}
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-[#0f9b58]"
      >
        <ArrowLeft className="h-4 w-4" />
        All business types
      </button>

      <div className="mb-6 flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gray-50 text-3xl">
          {meta.emoji}
        </span>
        <div>
          <h1 className="text-2xl font-bold text-[#1a1a2e]">Set up your {meta.label.toLowerCase()}</h1>
          <p className="text-sm text-gray-500">{meta.tagline}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
        {config.fields.map((field) => (
          <div key={field.name} className="space-y-1.5">
            <Label htmlFor={field.name} className="text-gray-700">
              {field.label}
              {field.required && <span className="text-red-500"> *</span>}
            </Label>
            {field.type === 'select' ? (
              <select
                id={field.name}
                value={values[field.name] ?? ''}
                onChange={(e) => setValues((p) => ({ ...p, [field.name]: e.target.value }))}
                className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm capitalize outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10"
              >
                <option value="">Select…</option>
                {field.options?.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt.replace(/_/g, ' ').toLowerCase()}
                  </option>
                ))}
              </select>
            ) : (
              <Input
                id={field.name}
                type={field.type}
                placeholder={field.placeholder}
                value={values[field.name] ?? ''}
                onChange={(e) => setValues((p) => ({ ...p, [field.name]: e.target.value }))}
                className="rounded-xl"
              />
            )}
          </div>
        ))}

        <Button
          type="submit"
          variant="green"
          className="w-full rounded-xl"
          disabled={submitting || missingRequired}
        >
          {submitting ? 'Setting up…' : `Set up ${meta.label.toLowerCase()}`}
        </Button>
        <p className="text-center text-xs text-gray-400">
          You can add details, menu items and listings from your dashboard afterwards.
        </p>
      </form>
    </div>
  );
}

export default function BusinessOnboardingPage() {
  return (
    <ProtectedRoute>
      <OnboardingForm />
    </ProtectedRoute>
  );
}

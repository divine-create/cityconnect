'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ShieldAlert, Send } from 'lucide-react';
import { apiClient } from '../../lib/api';

const ALERT_TYPES = ['CITY_NOTICE', 'POWER_OUTAGE', 'ROAD_CLOSURE'];

export default function AdminFeedPage() {
  const [districtId, setDistrictId] = useState('yaba-lagos');
  const [type, setType] = useState('CITY_NOTICE');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const postAlert = useMutation({
    mutationFn: async () => {
      // The endpoint in the API
      await apiClient.post('/feed/notice', { district_id: districtId, type, title, body });
    },
    onSuccess: () => {
      toast.success('Alert broadcasted to feed');
      setTitle('');
      setBody('');
    },
    onError: () => toast.error('Failed to post alert'),
  });

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Feed & Alerts</h1>
        <p className="mt-1 text-sm text-gray-500">Post safety notices to the CitiFeed</p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <ShieldAlert className="h-5 w-5 text-red-500" />
            Post New Alert
          </h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">District</label>
              <input className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm" value={districtId} onChange={(e) => setDistrictId(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">Alert Type</label>
              <select
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {ALERT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Title</label>
            <input className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm" placeholder="e.g., Roadworks on Herbert Macaulay Way" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none">Body / Details</label>
            <textarea
              className="flex min-h-[100px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
              placeholder="Provide details about the notice..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          <button
            className="mt-4 flex w-full items-center justify-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-50"
            disabled={!title || !body || postAlert.isPending}
            onClick={() => postAlert.mutate()}
          >
            <Send className="mr-2 h-4 w-4" />
            Broadcast to Feed
          </button>
        </div>
      </div>
    </div>
  );
}

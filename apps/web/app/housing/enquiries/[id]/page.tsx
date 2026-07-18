'use client';

import { useState, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { housingApi, type EnquiryMessage, type EnquiryWithContext } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

function ChatBubble({ message, isMe }: { message: EnquiryMessage; isMe: boolean }) {
  return (
    <div className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${isMe ? 'bg-[#0f9b58] text-white rounded-br-none' : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none shadow-sm'}`}>
        <p>{message.body}</p>
        <span className={`block mt-1 text-[10px] ${isMe ? 'text-green-100' : 'text-gray-400'}`}>
          {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}

function ChatThread() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');

  const { data: enquiry, isLoading: loadingEnquiry } = useQuery<EnquiryWithContext | undefined>({
    queryKey: ['myEnquiries'],
    queryFn: async () => {
      const all = await housingApi.getMyEnquiries();
      return all.find(e => e.id === id);
    },
  });

  const { data: messages = [], isLoading: loadingMessages } = useQuery<EnquiryMessage[]>({
    queryKey: ['enquiryMessages', id],
    queryFn: () => housingApi.getEnquiryMessages(id),
    refetchInterval: 5000,
  });

  const send = useMutation({
    mutationFn: () => housingApi.sendMessage(id, text),
    onSuccess: () => {
      setText('');
      queryClient.invalidateQueries({ queryKey: ['enquiryMessages', id] });
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (loadingEnquiry || loadingMessages) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8 h-[calc(100vh-80px)] flex flex-col">
        <Skeleton className="mb-4 h-12 w-full rounded-xl" />
        <Skeleton className="flex-1 w-full rounded-2xl" />
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="font-medium text-gray-900">Enquiry not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-6 h-[calc(100vh-80px)] flex flex-col">
      <div className="flex items-center gap-3 mb-4 bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
        <button
          onClick={() => router.push('/housing/enquiries')}
          className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="font-bold text-[#1a1a2e]">{enquiry.property?.title ?? 'Chat'}</h1>
          <p className="text-xs text-gray-500">Landlord messaging</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto rounded-2xl bg-gray-50 p-4 border border-gray-100" ref={scrollRef}>
        {messages.map((m) => (
          <ChatBubble key={m.id} message={m} isMe={m.sender_id === user?.id} />
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && text.trim()) {
              e.preventDefault();
              send.mutate();
            }
          }}
          placeholder="Type a message..."
          className="flex-1 rounded-full border border-gray-200 bg-white px-5 py-3 text-sm outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10"
        />
        <Button
          onClick={() => send.mutate()}
          disabled={!text.trim() || send.isPending}
          className="h-12 w-12 rounded-full p-0 flex items-center justify-center bg-[#0f9b58] hover:bg-[#0f9b58]/90 text-white"
        >
          <Send className="h-5 w-5 ml-[-2px]" />
        </Button>
      </div>
    </div>
  );
}

export default function EnquiryChatPage() {
  return (
    <ProtectedRoute>
      <ChatThread />
    </ProtectedRoute>
  );
}

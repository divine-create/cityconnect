'use client';

import { useQuery } from '@tanstack/react-query';
import { feedApi, FeedEvent } from '@/lib/api';

export function useFeed(districtId?: string) {
  const { data, isLoading, refetch } = useQuery<FeedEvent[]>({
    queryKey: ['feed', districtId],
    queryFn: () => feedApi.getEvents(districtId),
    refetchInterval: 30000,
    staleTime: 25000,
  });

  return {
    events: data ?? [],
    isLoading,
    refetch,
  };
}

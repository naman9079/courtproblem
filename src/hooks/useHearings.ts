import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/contexts/AuthContext';

interface Notification {
  id: string;
  is_read: boolean;
  [key: string]: unknown;
}

export const useHearings = (caseId: string) => {
  const { user } = useAuth();

  const { data: hearings, isLoading } = useQuery({
    queryKey: ['hearings', caseId],
    queryFn: async () => {
      return await apiClient.getHearings(caseId);
    },
    enabled: !!user && !!caseId,
  });

  return {
    hearings: hearings || [],
    isLoading,
  };
};

export const useEvidence = (caseId: string) => {
  const { user } = useAuth();

  const { data: evidence, isLoading } = useQuery({
    queryKey: ['evidence', caseId],
    queryFn: async () => {
      return await apiClient.getEvidence(caseId);
    },
    enabled: !!user && !!caseId,
  });

  return {
    evidence: evidence || [],
    isLoading,
  };
};

export const useNotifications = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      return await apiClient.getNotifications() as Notification[];
    },
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const markAsRead = useMutation({
    mutationFn: async (id: string) => {
      return await apiClient.markNotificationRead(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllAsRead = useMutation({
    mutationFn: async () => {
      const notificationList = (notifications || []) as Notification[];
      await Promise.all(
        notificationList
          .filter((n: Notification) => !n.is_read)
          .map((n: Notification) => apiClient.markNotificationRead(n.id))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const notificationList = (notifications || []) as Notification[];
  const unreadCount = notificationList.filter((n: Notification) => !n.is_read).length;

  return {
    notifications: notificationList,
    isLoading,
    unreadCount,
    markAsRead: markAsRead.mutateAsync,
    markAllAsRead: markAllAsRead.mutateAsync,
  };
};

export const useCaseActivities = (caseId: string) => {
  const { user } = useAuth();

  const { data: activities, isLoading } = useQuery({
    queryKey: ['case-activities', caseId],
    queryFn: async () => {
      return await apiClient.getCaseActivities(caseId);
    },
    enabled: !!user && !!caseId,
  });

  return {
    activities: activities || [],
    isLoading,
  };
};

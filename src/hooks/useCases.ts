import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/contexts/AuthContext';

export interface Case {
  id: string;
  case_number: string;
  title: string;
  type: string;
  court: string;
  petitioner: string;
  respondent: string;
  description?: string;
  filing_date: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: string;
  current_phase: string;
  filed_by?: string;
  assigned_judge?: string;
  assigned_lawyer?: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
  is_delay_flagged: boolean;
  delay_reason?: string;
}

export interface CreateCaseData {
  case_number?: string;
  title: string;
  type: string;
  court: string;
  petitioner: string;
  respondent: string;
  description?: string;
  filing_date: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
}

export const useCases = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: cases, isLoading, error } = useQuery({
    queryKey: ['cases'],
    queryFn: async () => {
      return await apiClient.getCases() as Case[];
    },
    enabled: !!user,
  });

  const createCase = useMutation({
    mutationFn: async (caseData: CreateCaseData) => {
      return await apiClient.createCase(caseData as unknown as Record<string, unknown>);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      queryClient.invalidateQueries({ queryKey: ['case-stats'] });
    },
  });

  const updateCase = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Case> & { id: string }) => {
      return await apiClient.updateCase(id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      queryClient.invalidateQueries({ queryKey: ['case-stats'] });
    },
  });

  return {
    cases: cases || [],
    isLoading,
    error,
    createCase: createCase.mutateAsync,
    updateCase: updateCase.mutateAsync,
    isCreating: createCase.isPending,
    isUpdating: updateCase.isPending,
  };
};

export const useCase = (id: string) => {
  const { user } = useAuth();

  const { data: caseData, isLoading, error } = useQuery({
    queryKey: ['case', id],
    queryFn: async () => {
      return await apiClient.getCase(id) as Case;
    },
    enabled: !!user && !!id,
  });

  return {
    case: caseData,
    isLoading,
    error,
  };
};

export const useCaseStats = () => {
  const { user } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['case-stats'],
    queryFn: async () => {
      return await apiClient.getStats();
    },
    enabled: !!user,
  });

  return {
    stats: stats || {
      totalCases: 0,
      pendingCases: 0,
      resolvedCases: 0,
      highPriorityCases: 0,
      delayFlaggedCases: 0,
      avgCaseAge: 0,
      delayedCases: 0,
      typeDistribution: [],
    },
    isLoading,
  };
};

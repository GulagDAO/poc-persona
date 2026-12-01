import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, Persona } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetCallerPersona() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Persona | null>({
    queryKey: ['callerPersona'],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getCallerPersona();
      } catch (error: any) {
        // If persona doesn't exist, return null instead of throwing
        if (error.message?.includes('not found')) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

export function useCreatePersona() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (loreName: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createPersona(loreName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['callerPersona'] });
    },
  });
}

export function useConfirmPersona() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.confirmPersona();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['callerPersona'] });
    },
  });
}

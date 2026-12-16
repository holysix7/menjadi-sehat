import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";
import { applyChecks, nextVersion, type PlanVersion, putVersion, type Workout } from "@/lib/plan";
import { queryKeys, queryService } from "@/lib/query";

export function useWorkout() {
  return useQuery({ queryKey: queryKeys.workout, queryFn: queryService.workout });
}

function useWorkoutMutation<T>(
  mutationFn: (input: T) => Promise<unknown>,
  update: (workout: Workout, input: T) => Workout,
) {
  const queryClient = useQueryClient();
  const key = queryKeys.workout;

  return useMutation({
    mutationKey: key,
    // Dikirim satu per satu supaya centangan yang ditekan beruntun tersimpan sesuai urutan.
    scope: { id: "workout" },
    mutationFn,

    // Optimistic update: tampilan langsung berubah tanpa menunggu data tersimpan.
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Workout>(key);
      if (previous) queryClient.setQueryData<Workout>(key, update(previous, input));
      return { previous };
    },

    // Gagal: kembalikan tampilan seperti semula.
    onError: (_error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },

    // Ambil ulang data asli setelah perubahan terakhir, supaya tidak menimpa yang masih antre.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: key }) !== 1) return;
      void queryClient.invalidateQueries({ queryKey: queryKeys.challenge });
      return queryClient.invalidateQueries({ queryKey: key });
    },
  });
}

export function useSetChecks() {
  return useWorkoutMutation(queryService.setChecks, (workout, { date, keys, checked }) => ({
    ...workout,
    checks: applyChecks(workout.checks, date, keys, checked),
  }));
}

export function useEditPlan(today: string) {
  const queryClient = useQueryClient();
  const { mutate } = useWorkoutMutation(queryService.savePlan, (workout, version) => ({
    ...workout,
    ...putVersion(workout, version),
  }));

  return (change: (version: PlanVersion) => PlanVersion) => {
    const workout = queryClient.getQueryData<Workout>(queryKeys.workout);
    if (workout) mutate(nextVersion(workout, today, change));
  };
}

/** Pesan error kalau perubahan terakhir gagal disimpan. */
export function useSaveError() {
  return useMutationState({
    filters: { mutationKey: queryKeys.workout },
    select: (mutation) => mutation.state.error?.message ?? null,
  }).at(-1);
}

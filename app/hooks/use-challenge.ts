import { useQuery } from "@tanstack/react-query";
import { queryKeys, queryService } from "@/lib/query";

export function useChallenge(today: string) {
  return useQuery({ queryKey: [...queryKeys.challenge, today], queryFn: () => queryService.challenge(today) });
}

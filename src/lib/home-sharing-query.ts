import { queryOptions } from "@tanstack/react-query";
import { getHomeSharing } from "./home-sharing.functions";

export const homeSharingQuery = queryOptions({
  queryKey: ["home-sharing"],
  queryFn: async () => {
    try {
      return await getHomeSharing();
    } catch {
      return {};
    }
  },
  staleTime: 0,
});

import { defineStore } from "pinia";
// @ts-ignore
import { createSanityClient } from "~/lib/sanity/client";
// @ts-ignore
import { upcomingQuery } from "~/queries/upcoming";

export interface UpcomingShow {
  _key?: string;
  date: string | null;
  time: string | null;
  ticketLink: string | null;
}

export interface UpcomingEntry {
  _id: string;
  title: string;
  date: string | null;
  location: string | null;
  category: string | null;
  credits: unknown[] | null;
  info: unknown[] | null;
  link: string | null;
  isEmmaDancing: boolean | null;
  shows: UpcomingShow[] | null;
}

export const useUpcomingStore = defineStore("upcoming", {
  state: () => ({
    entries: [] as UpcomingEntry[],
    loading: false,
    error: null as string | null,
  }),

  getters: {
    ready: (state) => state.entries.length > 0 && !state.loading,
  },

  actions: {
    async fetchAll() {
      if (this.loading) return;

      this.loading = true;
      this.error = null;

      try {
        // @ts-ignore
        const config = useRuntimeConfig();
        const client = createSanityClient({
          projectId: config.public.sanityProjectId,
          dataset: config.public.sanityDataset,
        });
        this.entries = await client.fetch<UpcomingEntry[]>(upcomingQuery);
      } catch (err) {
        console.error("[upcoming] fetch failed", err);
        this.error =
          err instanceof Error ? err.message : "Failed to load forthcoming";
        throw err;
      } finally {
        this.loading = false;
      }
    },
  },
});

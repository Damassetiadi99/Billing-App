"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// Keep only UI/client state here. Server data stays in TanStack Query.
export const useUIStore = create(
  persist(
    (set) => ({
      theme: "light",
      sidebarCollapsed: false,
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === "light" ? "dark" : "light"
        })),
      toggleSidebar: () =>
        set((state) => ({
          sidebarCollapsed: !state.sidebarCollapsed
        }))
    }),
    {
      name: "billing-ui-store"
    }
  )
);

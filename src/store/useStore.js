import { create } from 'zustand';

const useStore = create((set) => ({
  // Visualization mode
  vizMode: 'points', // 'points' | 'hex'
  setVizMode: (mode) => set({ vizMode: mode }),

  // Sidebar
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  // Selected ticket
  selectedTicket: null,
  setSelectedTicket: (ticket) => set({ selectedTicket: ticket }),

  // Viewport bounding box (updated by camera.moveEnd)
  viewportBbox: {
    west: -75.20,
    south: 39.93,
    east: -75.12,
    north: 39.98,
  },
  setViewportBbox: (bbox) => set({ viewportBbox: bbox }),

  // Filters
  filters: {
    dateFrom: '2025-01-01',
    dateTo: new Date().toISOString().split('T')[0],
    categories: [], // empty = all categories
    status: 'all', // 'all' | 'open' | 'closed'
  },
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
}));

export default useStore;

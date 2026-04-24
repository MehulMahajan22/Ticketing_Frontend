import { create } from 'zustand';
import { Ticket, Reply, Event } from '../types';

interface TicketsState {
  // List view state
  tickets: Ticket[];
  currentTicket: Ticket | null;
  timeline: { events: Event[]; replies: Reply[] } | null;
  
  // Loading states
  listLoading: boolean;
  detailLoading: boolean;
  replyLoading: boolean;
  statusChanging: boolean;
  
  // Error state
  error: string | null;
  
  // Pagination
  currentPage: number;
  totalPages: number;
  totalTickets: number;
  
  // Filters
  statusFilter: string | null;
  priorityFilter: string | null;
  searchQuery: string;
  
  // Actions
  setTickets: (tickets: Ticket[]) => void;
  setCurrentTicket: (ticket: Ticket | null) => void;
  setTimeline: (timeline: { events: Event[]; replies: Reply[] } | null) => void;
  setListLoading: (loading: boolean) => void;
  setDetailLoading: (loading: boolean) => void;
  setReplyLoading: (loading: boolean) => void;
  setStatusChanging: (changing: boolean) => void;
  setError: (error: string | null) => void;
  setCurrentPage: (page: number) => void;
  setTotalPages: (pages: number) => void;
  setTotalTickets: (total: number) => void;
  setStatusFilter: (status: string | null) => void;
  setPriorityFilter: (priority: string | null) => void;
  setSearchQuery: (query: string) => void;
  reset: () => void;
}

export const useTicketsStore = create<TicketsState>((set) => ({
  tickets: [],
  currentTicket: null,
  timeline: null,
  listLoading: false,
  detailLoading: false,
  replyLoading: false,
  statusChanging: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  totalTickets: 0,
  statusFilter: null,
  priorityFilter: null,
  searchQuery: '',
  
  setTickets: (tickets) => set({ tickets }),
  setCurrentTicket: (ticket) => set({ currentTicket: ticket }),
  setTimeline: (timeline) => set({ timeline }),
  setListLoading: (loading) => set({ listLoading: loading }),
  setDetailLoading: (loading) => set({ detailLoading: loading }),
  setReplyLoading: (loading) => set({ replyLoading: loading }),
  setStatusChanging: (changing) => set({ statusChanging: changing }),
  setError: (error) => set({ error }),
  setCurrentPage: (page) => set({ currentPage: page }),
  setTotalPages: (pages) => set({ totalPages: pages }),
  setTotalTickets: (total) => set({ totalTickets: total }),
  setStatusFilter: (status) => set({ statusFilter: status }),
  setPriorityFilter: (priority) => set({ priorityFilter: priority }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  reset: () =>
    set({
      tickets: [],
      currentTicket: null,
      timeline: null,
      listLoading: false,
      detailLoading: false,
      replyLoading: false,
      statusChanging: false,
      error: null,
      currentPage: 1,
      totalPages: 1,
      totalTickets: 0,
      statusFilter: null,
      priorityFilter: null,
      searchQuery: '',
    }),
}));
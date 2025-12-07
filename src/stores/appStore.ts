import { create } from 'zustand';

interface AppState {
  // 侧边栏状态
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  
  // 当前选中的笔记本 ID
  selectedNotebookId: number | null;
  setSelectedNotebookId: (id: number | null) => void;
  
  // 当前选中的标签 ID
  selectedTagId: number | null;
  setSelectedTagId: (id: number | null) => void;
  
  // 视图模式: all | archived | trash
  viewMode: 'all' | 'archived' | 'trash';
  setViewMode: (mode: 'all' | 'archived' | 'trash') => void;
  
  // 搜索关键词
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // 当前编辑的笔记 ID
  editingNoteId: number | null;
  setEditingNoteId: (id: number | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  
  selectedNotebookId: null,
  setSelectedNotebookId: (id) => set({ 
    selectedNotebookId: id, 
    selectedTagId: null,
    viewMode: 'all',
    searchQuery: '',
  }),
  
  selectedTagId: null,
  setSelectedTagId: (id) => set({ 
    selectedTagId: id,
    selectedNotebookId: null,
    viewMode: 'all',
    searchQuery: '',
  }),
  
  viewMode: 'all',
  setViewMode: (mode) => set({ 
    viewMode: mode,
    selectedNotebookId: null,
    selectedTagId: null,
    searchQuery: '',
  }),
  
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  editingNoteId: null,
  setEditingNoteId: (id) => set({ editingNoteId: id }),
}));

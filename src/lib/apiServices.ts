import { api } from './api';
import type {
  Token,
  User,
  Note,
  NoteListItem,
  NoteCreate,
  NoteUpdate,
  NotePatch,
  PaginatedResponse,
  Notebook,
  NotebookCreate,
  NotebookUpdate,
  Tag,
  TagCreate,
  SearchResponse,
  Image,
  ChangePasswordRequest,
  HealthCheck,
} from '../types';

// ============ 认证 API ============
export const authApi = {
  login: async (username: string, password: string): Promise<Token> => {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    const response = await api.post<Token>('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/auth/me');
    return response.data;
  },

  changePassword: async (data: ChangePasswordRequest): Promise<void> => {
    await api.post('/auth/change-password', data);
  },
};

// ============ 笔记 API ============
export interface NotesQueryParams {
  page?: number;
  page_size?: number;
  notebook_id?: number;
  tag_id?: number;
  is_archived?: boolean;
  is_pinned?: boolean;
  include_deleted?: boolean;
  sort_by?: 'created_at' | 'updated_at';
  sort_order?: 'asc' | 'desc';
}

export const notesApi = {
  list: async (params: NotesQueryParams = {}): Promise<PaginatedResponse<NoteListItem>> => {
    const response = await api.get<PaginatedResponse<NoteListItem>>('/notes', { params });
    return response.data;
  },

  get: async (id: number): Promise<Note> => {
    const response = await api.get<Note>(`/notes/${id}`);
    return response.data;
  },

  create: async (data: NoteCreate): Promise<Note> => {
    const response = await api.post<Note>('/notes', data);
    return response.data;
  },

  update: async (id: number, data: NoteUpdate): Promise<Note> => {
    const response = await api.put<Note>(`/notes/${id}`, data);
    return response.data;
  },

  patch: async (id: number, data: NotePatch): Promise<Note> => {
    const response = await api.patch<Note>(`/notes/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/notes/${id}`);
  },

  restore: async (id: number): Promise<Note> => {
    const response = await api.post<Note>(`/notes/${id}/restore`);
    return response.data;
  },

  archive: async (id: number): Promise<Note> => {
    const response = await api.post<Note>(`/notes/${id}/archive`);
    return response.data;
  },

  unarchive: async (id: number): Promise<Note> => {
    const response = await api.post<Note>(`/notes/${id}/unarchive`);
    return response.data;
  },

  pin: async (id: number): Promise<Note> => {
    const response = await api.post<Note>(`/notes/${id}/pin`);
    return response.data;
  },

  unpin: async (id: number): Promise<Note> => {
    const response = await api.post<Note>(`/notes/${id}/unpin`);
    return response.data;
  },
};

// ============ 笔记本 API ============
export const notebooksApi = {
  list: async (): Promise<Notebook[]> => {
    const response = await api.get<Notebook[]>('/notebooks');
    return response.data;
  },

  get: async (id: number): Promise<Notebook> => {
    const response = await api.get<Notebook>(`/notebooks/${id}`);
    return response.data;
  },

  create: async (data: NotebookCreate): Promise<Notebook> => {
    const response = await api.post<Notebook>('/notebooks', data);
    return response.data;
  },

  update: async (id: number, data: NotebookUpdate): Promise<Notebook> => {
    const response = await api.put<Notebook>(`/notebooks/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/notebooks/${id}`);
  },
};

// ============ 标签 API ============
export const tagsApi = {
  list: async (): Promise<Tag[]> => {
    const response = await api.get<Tag[]>('/tags');
    return response.data;
  },

  get: async (id: number): Promise<Tag> => {
    const response = await api.get<Tag>(`/tags/${id}`);
    return response.data;
  },

  create: async (data: TagCreate): Promise<Tag> => {
    const response = await api.post<Tag>('/tags', data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/tags/${id}`);
  },
};

// ============ 图片 API ============
export const imagesApi = {
  listByNote: async (noteId: number): Promise<Image[]> => {
    const response = await api.get<Image[]>(`/notes/${noteId}/images`);
    return response.data;
  },

  upload: async (noteId: number, file: File): Promise<Image> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<Image>(`/notes/${noteId}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (imageId: number): Promise<void> => {
    await api.delete(`/images/${imageId}`);
  },
};

// ============ 搜索 API ============
export interface SearchParams {
  q: string;
  notebook_id?: number;
  tag_id?: number;
  is_archived?: boolean;
}

export const searchApi = {
  notes: async (params: SearchParams): Promise<SearchResponse> => {
    const response = await api.get<SearchResponse>('/search/notes', { params });
    return response.data;
  },
};

// ============ 系统 API ============
export const systemApi = {
  health: async (): Promise<HealthCheck> => {
    const response = await api.get<HealthCheck>('/health');
    return response.data;
  },

  backup: async (): Promise<{ message: string; filename: string }> => {
    const response = await api.post<{ message: string; filename: string }>('/admin/backup');
    return response.data;
  },
};

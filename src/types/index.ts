// 标签
export interface Tag {
  id: number;
  name: string;
  color: string;
  created_at: string;
}

export interface TagCreate {
  name: string;
  color?: string;
}

// 笔记本
export interface Notebook {
  id: number;
  name: string;
  description?: string;
  user_id: number;
  created_at: string;
  updated_at?: string;
}

export interface NotebookCreate {
  name: string;
  description?: string;
}

export interface NotebookUpdate {
  name?: string;
  description?: string;
}

// 图片
export interface Image {
  id: number;
  filename: string;
  mime_type: string;
  file_size: number;
  created_at: string;
  url?: string;
}

// 笔记
export interface Note {
  id: number;
  title: string;
  content?: string;
  is_pinned: boolean;
  is_archived: boolean;
  user_id: number;
  notebook_id?: number;
  created_at: string;
  updated_at?: string;
  deleted_at?: string;
  tags: Tag[];
  images: Image[];
  notebook?: Notebook;
}

export interface NoteListItem {
  id: number;
  title: string;
  content?: string;
  is_pinned: boolean;
  is_archived: boolean;
  notebook_id?: number;
  created_at: string;
  updated_at?: string;
  tags: Tag[];
}

export interface NoteCreate {
  title: string;
  content?: string;
  notebook_id?: number;
  tag_ids?: number[];
  is_pinned?: boolean;
}

export interface NoteUpdate {
  title: string;
  content?: string;
  notebook_id?: number;
  tag_ids?: number[];
  is_pinned?: boolean;
  is_archived?: boolean;
}

export interface NotePatch {
  title?: string;
  content?: string;
  notebook_id?: number;
  tag_ids?: number[];
  is_pinned?: boolean;
  is_archived?: boolean;
}

// 分页响应
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// 搜索
export interface SearchResult {
  id: number;
  title: string;
  snippet: string;
  is_pinned: boolean;
  is_archived: boolean;
  updated_at?: string;
  tags: Tag[];
}

export interface SearchResponse {
  items: SearchResult[];
  total: number;
  query: string;
}

// 认证
export interface Token {
  access_token: string;
  token_type: string;
}

export interface User {
  id: number;
  username: string;
  is_active: boolean;
  created_at: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

// 系统
export interface HealthCheck {
  status: string;
  database: string;
  upload_dir?: string;
  timestamp: string;
}

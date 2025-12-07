import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Pin, Archive, FileText, Search, Loader2 } from 'lucide-react';
import { notesApi, searchApi } from '../lib/apiServices';
import { useAppStore } from '../stores/appStore';
import type { NoteListItem, SearchResult } from '../types';

interface NoteListProps {
  onSelectNote: (noteId: number) => void;
  selectedNoteId?: number;
}

export function NoteList({ onSelectNote, selectedNoteId }: NoteListProps) {
  const {
    selectedNotebookId,
    selectedTagId,
    viewMode,
    searchQuery,
    setSearchQuery,
  } = useAppStore();

  // 搜索模式
  const isSearchMode = searchQuery.trim().length > 0;

  // 获取笔记列表
  const {
    data: notesData,
    isLoading: isLoadingNotes,
  } = useQuery({
    queryKey: ['notes', selectedNotebookId, selectedTagId, viewMode],
    queryFn: () =>
      notesApi.list({
        notebook_id: selectedNotebookId ?? undefined,
        tag_id: selectedTagId ?? undefined,
        is_archived: viewMode === 'archived' ? true : viewMode === 'all' ? false : undefined,
        include_deleted: viewMode === 'trash',
        page_size: 100,
      }),
    enabled: !isSearchMode,
  });

  // 搜索笔记
  const {
    data: searchData,
    isLoading: isLoadingSearch,
  } = useQuery({
    queryKey: ['search', searchQuery],
    queryFn: () => searchApi.notes({ q: searchQuery }),
    enabled: isSearchMode,
  });

  const isLoading = isSearchMode ? isLoadingSearch : isLoadingNotes;
  const notes = isSearchMode ? searchData?.items : notesData?.items;

  // 获取视图标题
  const getViewTitle = () => {
    if (isSearchMode) return `搜索结果: "${searchQuery}"`;
    if (viewMode === 'archived') return '已归档';
    if (viewMode === 'trash') return '回收站';
    if (selectedNotebookId) return '笔记本';
    if (selectedTagId) return '标签';
    return '全部笔记';
  };

  // 格式化时间
  const formatTime = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return format(date, 'HH:mm', { locale: zhCN });
    } else if (diffDays === 1) {
      return '昨天';
    } else if (diffDays < 7) {
      return format(date, 'EEEE', { locale: zhCN });
    } else {
      return format(date, 'MM/dd', { locale: zhCN });
    }
  };

  // 获取摘要
  const getSnippet = (note: NoteListItem | SearchResult) => {
    if ('snippet' in note && note.snippet) {
      return note.snippet;
    }
    if ('content' in note && note.content) {
      return note.content.slice(0, 100).replace(/\n/g, ' ');
    }
    return '无内容';
  };

  return (
    <div className="w-80 bg-slate-800/50 border-r border-slate-700 flex flex-col h-full">
      {/* 搜索栏 */}
      <div className="p-4 border-b border-slate-700">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索笔记..."
            className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* 标题 */}
      <div className="px-4 py-3 border-b border-slate-700">
        <h2 className="text-lg font-semibold text-white">{getViewTitle()}</h2>
        <p className="text-sm text-slate-400 mt-1">
          {notes?.length ?? 0} 条笔记
        </p>
      </div>

      {/* 笔记列表 */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
          </div>
        ) : notes && notes.length > 0 ? (
          <div className="divide-y divide-slate-700">
            {notes.map((note) => (
              <button
                key={note.id}
                onClick={() => onSelectNote(note.id)}
                className={`w-full p-4 text-left transition ${
                  selectedNoteId === note.id
                    ? 'bg-indigo-600/20 border-l-2 border-indigo-500'
                    : 'hover:bg-slate-700/50 border-l-2 border-transparent'
                }`}
              >
                {/* 标题行 */}
                <div className="flex items-center gap-2 mb-1">
                  {note.is_pinned && (
                    <Pin className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  )}
                  {note.is_archived && (
                    <Archive className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  )}
                  <h3 className="text-white font-medium truncate flex-1">
                    {note.title || '无标题'}
                  </h3>
                </div>

                {/* 摘要 */}
                <p className="text-sm text-slate-400 line-clamp-2 mb-2">
                  {getSnippet(note)}
                </p>

                {/* 底部：时间和标签 */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {formatTime(note.updated_at)}
                  </span>
                  {note.tags && note.tags.length > 0 && (
                    <div className="flex items-center gap-1">
                      {note.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag.id}
                          className="px-1.5 py-0.5 text-xs rounded"
                          style={{
                            backgroundColor: `${tag.color}20`,
                            color: tag.color,
                          }}
                        >
                          {tag.name}
                        </span>
                      ))}
                      {note.tags.length > 2 && (
                        <span className="text-xs text-slate-500">
                          +{note.tags.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <FileText className="w-12 h-12 text-slate-600 mb-4" />
            <p className="text-slate-400">
              {isSearchMode ? '没有找到匹配的笔记' : '暂无笔记'}
            </p>
            {!isSearchMode && (
              <p className="text-sm text-slate-500 mt-1">
                点击左上角「新建笔记」开始记录
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

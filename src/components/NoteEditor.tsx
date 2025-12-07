import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Save,
  Trash2,
  Archive,
  ArchiveRestore,
  Pin,
  PinOff,
  Image as ImageIcon,
  Undo2,
  Edit3,
  Eye,
  Loader2,
  MoreVertical,
  Folder,
  Tag,
  X,
  Check,
} from 'lucide-react';
import { notesApi, imagesApi, notebooksApi, tagsApi } from '../lib/apiServices';
import { useAppStore } from '../stores/appStore';
import toast from 'react-hot-toast';
import type { Note, NoteCreate, NoteUpdate, Notebook, Tag as TagType } from '../types';

interface NoteEditorProps {
  noteId?: number;
  isNewNote?: boolean;
  onNoteCreated?: (noteId: number) => void;
  onNoteDeleted?: () => void;
}

export function NoteEditor({ noteId, isNewNote, onNoteCreated, onNoteDeleted }: NoteEditorProps) {
  const { selectedNotebookId } = useAppStore();

  // 获取笔记详情
  const { data: note, isLoading: isLoadingNote } = useQuery({
    queryKey: ['note', noteId],
    queryFn: () => notesApi.get(noteId!),
    enabled: !!noteId && !isNewNote,
  });

  // 获取笔记本列表
  const { data: notebooks = [] } = useQuery({
    queryKey: ['notebooks'],
    queryFn: notebooksApi.list,
  });

  // 获取标签列表
  const { data: tags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: tagsApi.list,
  });

  // 渲染空状态
  if (!noteId && !isNewNote) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900/50">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-800 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Edit3 className="w-8 h-8 text-slate-600" />
          </div>
          <h3 className="text-lg font-medium text-slate-400">选择或创建一个笔记</h3>
          <p className="text-sm text-slate-500 mt-2">从左侧列表选择笔记，或点击「新建笔记」</p>
        </div>
      </div>
    );
  }

  // 加载中
  if (isLoadingNote) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900/50">
        <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
      </div>
    );
  }

  // 准备初始数据
  const initialData = isNewNote
    ? {
        title: '',
        content: '',
        notebook_id: selectedNotebookId,
        tags: [],
        is_pinned: false,
        is_archived: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    : note;

  if (!initialData) return null;

  return (
    <NoteForm
      key={isNewNote ? 'new' : noteId} // 关键：切换笔记时强制重新渲染组件
      initialData={initialData as Note}
      noteId={noteId}
      isNewNote={isNewNote}
      notebooks={notebooks}
      tags={tags}
      onNoteCreated={onNoteCreated}
      onNoteDeleted={onNoteDeleted}
    />
  );
}

interface NoteFormProps {
  initialData: Note;
  noteId?: number;
  isNewNote?: boolean;
  notebooks: Notebook[];
  tags: TagType[];
  onNoteCreated?: (noteId: number) => void;
  onNoteDeleted?: () => void;
}

function NoteForm({
  initialData,
  noteId,
  isNewNote,
  notebooks,
  tags,
  onNoteCreated,
  onNoteDeleted,
}: NoteFormProps) {
  const queryClient = useQueryClient();
  
  const [title, setTitle] = useState(initialData.title);
  const [content, setContent] = useState(initialData.content || '');
  const [selectedNotebook, setSelectedNotebook] = useState<number | null>(initialData.notebook_id ?? null);
  const [selectedTags, setSelectedTags] = useState<number[]>(initialData.tags ? initialData.tags.map((t) => t.id) : []);
  const [isEditing, setIsEditing] = useState(isNewNote || false);
  const [showMenu, setShowMenu] = useState(false);
  const [showNotebookSelect, setShowNotebookSelect] = useState(false);
  const [showTagSelect, setShowTagSelect] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭菜单
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 创建笔记
  const createMutation = useMutation({
    mutationFn: (data: NoteCreate) => notesApi.create(data),
    onSuccess: (newNote) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success('笔记创建成功');
      onNoteCreated?.(newNote.id);
      setHasChanges(false);
    },
    onError: () => {
      toast.error('创建笔记失败');
    },
  });

  // 更新笔记
  const updateMutation = useMutation({
    mutationFn: (data: NoteUpdate) => notesApi.update(noteId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['note', noteId] });
      toast.success('笔记已保存');
      setHasChanges(false);
    },
    onError: () => {
      toast.error('保存笔记失败');
    },
  });

  // 删除笔记
  const deleteMutation = useMutation({
    mutationFn: () => notesApi.delete(noteId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success('笔记已移至回收站');
      onNoteDeleted?.();
    },
    onError: () => {
      toast.error('删除笔记失败');
    },
  });

  // 恢复笔记
  const restoreMutation = useMutation({
    mutationFn: () => notesApi.restore(noteId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['note', noteId] });
      toast.success('笔记已恢复');
    },
    onError: () => {
      toast.error('恢复笔记失败');
    },
  });

  // 归档/取消归档
  const archiveMutation = useMutation({
    mutationFn: () => initialData.is_archived ? notesApi.unarchive(noteId!) : notesApi.archive(noteId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['note', noteId] });
      toast.success(initialData.is_archived ? '已取消归档' : '已归档');
    },
    onError: () => {
      toast.error('操作失败');
    },
  });

  // 置顶/取消置顶
  const pinMutation = useMutation({
    mutationFn: () => initialData.is_pinned ? notesApi.unpin(noteId!) : notesApi.pin(noteId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['note', noteId] });
      toast.success(initialData.is_pinned ? '已取消置顶' : '已置顶');
    },
    onError: () => {
      toast.error('操作失败');
    },
  });

  // 上传图片
  const uploadImageMutation = useMutation({
    mutationFn: (file: File) => imagesApi.upload(noteId!, file),
    onSuccess: (image) => {
      // 插入图片 Markdown
      const imageMarkdown = `\n![${image.filename}](/api/images/${image.id})\n`;
      setContent((prev) => prev + imageMarkdown);
      setHasChanges(true);
      queryClient.invalidateQueries({ queryKey: ['note', noteId] });
      toast.success('图片上传成功');
    },
    onError: () => {
      toast.error('图片上传失败');
    },
  });

  // 保存笔记
  const handleSave = useCallback(() => {
    if (!title.trim()) {
      toast.error('标题不能为空');
      return;
    }

    const data = {
      title: title.trim(),
      content: content || '',
      notebook_id: selectedNotebook ?? undefined,
      tag_ids: selectedTags,
      is_pinned: initialData.is_pinned ?? false,
      is_archived: initialData.is_archived ?? false,
    };

    if (isNewNote) {
      createMutation.mutate(data);
    } else {
      updateMutation.mutate(data);
    }
  }, [title, content, selectedNotebook, selectedTags, initialData, isNewNote, createMutation, updateMutation]);

  // 快捷键保存
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleSave]);

  // 处理图片上传
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!noteId) {
        toast.error('请先保存笔记再上传图片');
        return;
      }
      uploadImageMutation.mutate(file);
    }
  };

  // 处理内容变化
  const handleContentChange = (value: string) => {
    setContent(value);
    setHasChanges(true);
  };

  // 处理标题变化
  const handleTitleChange = (value: string) => {
    setTitle(value);
    setHasChanges(true);
  };

  const isDeleted = initialData.deleted_at != null;
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="flex-1 flex flex-col bg-slate-900/50 h-full">
      {/* 工具栏 */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-slate-700">
        <div className="flex items-center gap-2">
          {/* 笔记本选择 */}
          <div className="relative">
            <button
              onClick={() => setShowNotebookSelect(!showNotebookSelect)}
              className="flex items-center gap-1 px-3 py-1.5 text-sm text-slate-300 hover:text-white bg-slate-700/50 hover:bg-slate-700 rounded-lg transition"
            >
              <Folder className="w-4 h-4" />
              {selectedNotebook
                ? notebooks.find((n) => n.id === selectedNotebook)?.name || '未知笔记本'
                : '选择笔记本'}
            </button>
            {showNotebookSelect && (
              <div className="absolute top-full left-0 mt-1 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-lg py-1 z-10">
                <button
                  onClick={() => {
                    setSelectedNotebook(null);
                    setShowNotebookSelect(false);
                    setHasChanges(true);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700"
                >
                  无笔记本
                </button>
                {notebooks.map((notebook) => (
                  <button
                    key={notebook.id}
                    onClick={() => {
                      setSelectedNotebook(notebook.id);
                      setShowNotebookSelect(false);
                      setHasChanges(true);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-700 ${
                      selectedNotebook === notebook.id ? 'text-indigo-400' : 'text-slate-300'
                    }`}
                  >
                    {notebook.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 标签选择 */}
          <div className="relative">
            <button
              onClick={() => setShowTagSelect(!showTagSelect)}
              className="flex items-center gap-1 px-3 py-1.5 text-sm text-slate-300 hover:text-white bg-slate-700/50 hover:bg-slate-700 rounded-lg transition"
            >
              <Tag className="w-4 h-4" />
              {selectedTags.length > 0
                ? `${selectedTags.length} 个标签`
                : '添加标签'}
            </button>
            {showTagSelect && (
              <div className="absolute top-full left-0 mt-1 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-lg py-1 z-10 max-h-64 overflow-y-auto">
                {tags.length === 0 ? (
                  <p className="px-4 py-2 text-sm text-slate-500">暂无标签</p>
                ) : (
                  tags.map((tag) => (
                    <button
                      key={tag.id}
                      onClick={() => {
                        setSelectedTags((prev) =>
                          prev.includes(tag.id)
                            ? prev.filter((id) => id !== tag.id)
                            : [...prev, tag.id]
                        );
                        setHasChanges(true);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: tag.color }}
                        />
                        {tag.name}
                      </div>
                      {selectedTags.includes(tag.id) && (
                        <Check className="w-4 h-4 text-indigo-400" />
                      )}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* 已选标签 */}
          <div className="flex items-center gap-1 ml-2">
            {selectedTags.slice(0, 3).map((tagId) => {
              const tag = tags.find((t) => t.id === tagId);
              return tag ? (
                <span
                  key={tag.id}
                  className="flex items-center gap-1 px-2 py-0.5 text-xs rounded"
                  style={{
                    backgroundColor: `${tag.color}20`,
                    color: tag.color,
                  }}
                >
                  {tag.name}
                  <button
                    onClick={() => {
                      setSelectedTags((prev) => prev.filter((id) => id !== tag.id));
                      setHasChanges(true);
                    }}
                    className="hover:opacity-70"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ) : null;
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* 切换编辑/预览 */}
          {!isNewNote && !isDeleted && (
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`p-2 rounded-lg transition ${
                isEditing
                  ? 'text-indigo-400 bg-indigo-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
              title={isEditing ? '预览' : '编辑'}
            >
              {isEditing ? <Eye className="w-5 h-5" /> : <Edit3 className="w-5 h-5" />}
            </button>
          )}

          {/* 上传图片 */}
          {!isDeleted && noteId && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadImageMutation.isPending}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition"
                title="上传图片"
              >
                {uploadImageMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ImageIcon className="w-5 h-5" />
                )}
              </button>
            </>
          )}

          {/* 保存按钮 */}
          {!isDeleted && (
            <button
              onClick={handleSave}
              disabled={isSaving || !hasChanges}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                hasChanges
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  : 'bg-slate-700 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              保存
            </button>
          )}

          {/* 更多操作 */}
          {!isNewNote && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {showMenu && (
                <div className="absolute top-full right-0 mt-1 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-lg py-1 z-10">
                  {isDeleted ? (
                    <button
                      onClick={() => {
                        restoreMutation.mutate();
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700 flex items-center gap-2"
                    >
                      <Undo2 className="w-4 h-4" />
                      恢复笔记
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          pinMutation.mutate();
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700 flex items-center gap-2"
                      >
                        {initialData.is_pinned ? (
                          <>
                            <PinOff className="w-4 h-4" />
                            取消置顶
                          </>
                        ) : (
                          <>
                            <Pin className="w-4 h-4" />
                            置顶
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          archiveMutation.mutate();
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700 flex items-center gap-2"
                      >
                        {initialData.is_archived ? (
                          <>
                            <ArchiveRestore className="w-4 h-4" />
                            取消归档
                          </>
                        ) : (
                          <>
                            <Archive className="w-4 h-4" />
                            归档
                          </>
                        )}
                      </button>
                      <hr className="my-1 border-slate-700" />
                      <button
                        onClick={() => {
                          if (confirm('确定要删除这个笔记吗？')) {
                            deleteMutation.mutate();
                            setShowMenu(false);
                          }
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-slate-700 flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        删除
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 编辑区域 */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-6">
          {/* 标题 */}
          {isEditing ? (
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="笔记标题"
              className="w-full text-3xl font-bold text-white bg-transparent border-none outline-none placeholder-slate-600 mb-4"
              disabled={isDeleted}
            />
          ) : (
            <h1 className="text-3xl font-bold text-white mb-4">{title || '无标题'}</h1>
          )}

          {/* 元信息 */}
          {initialData.created_at && (
            <div className="flex items-center gap-4 text-sm text-slate-500 mb-6">
              <span>
                创建于 {format(new Date(initialData.created_at), 'yyyy年MM月dd日 HH:mm', { locale: zhCN })}
              </span>
              {initialData.updated_at && (
                <span>
                  更新于 {format(new Date(initialData.updated_at), 'yyyy年MM月dd日 HH:mm', { locale: zhCN })}
                </span>
              )}
            </div>
          )}

          {/* 内容 */}
          {isEditing ? (
            <textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="开始写笔记... 支持 Markdown 格式"
              className="w-full min-h-[500px] text-slate-200 bg-transparent border-none outline-none resize-none placeholder-slate-600 leading-relaxed"
              disabled={isDeleted}
            />
          ) : (
            <div className="markdown-content">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  img: ({ src, alt }) => {
                    // 处理图片 URL
                    let imgSrc = src;
                    if (src?.startsWith('/api/images/')) {
                      imgSrc = src;
                    }
                    return (
                      <img
                        src={imgSrc}
                        alt={alt || ''}
                        className="max-w-full h-auto rounded-lg"
                        loading="lazy"
                      />
                    );
                  },
                }}
              >
                {content || '*暂无内容*'}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

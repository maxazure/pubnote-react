import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Book,
  Tag,
  Plus,
  ChevronDown,
  ChevronRight,
  Folder,
  Archive,
  Trash2,
  Settings,
  LogOut,
  FileText,
  Menu,
  X,
} from 'lucide-react';
import { notebooksApi, tagsApi } from '../lib/apiServices';
import { useAppStore } from '../stores/appStore';
import { useAuthStore } from '../stores/authStore';
import { useNavigate } from '@tanstack/react-router';
import toast from 'react-hot-toast';

interface SidebarProps {
  onCreateNote: () => void;
}

export function Sidebar({ onCreateNote }: SidebarProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { logout, user } = useAuthStore();
  const {
    sidebarCollapsed,
    toggleSidebar,
    selectedNotebookId,
    setSelectedNotebookId,
    selectedTagId,
    setSelectedTagId,
    viewMode,
    setViewMode,
  } = useAppStore();

  const [notebooksExpanded, setNotebooksExpanded] = useState(true);
  const [tagsExpanded, setTagsExpanded] = useState(true);
  const [showNewNotebook, setShowNewNotebook] = useState(false);
  const [showNewTag, setShowNewTag] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#6366f1');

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

  // 创建笔记本
  const createNotebookMutation = useMutation({
    mutationFn: notebooksApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notebooks'] });
      setShowNewNotebook(false);
      setNewNotebookName('');
      toast.success('笔记本创建成功');
    },
    onError: () => {
      toast.error('创建笔记本失败');
    },
  });

  // 创建标签
  const createTagMutation = useMutation({
    mutationFn: tagsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      setShowNewTag(false);
      setNewTagName('');
      setNewTagColor('#6366f1');
      toast.success('标签创建成功');
    },
    onError: () => {
      toast.error('创建标签失败');
    },
  });

  const handleLogout = () => {
    logout();
    navigate({ to: '/login' });
    toast.success('已退出登录');
  };

  const handleCreateNotebook = () => {
    if (!newNotebookName.trim()) return;
    createNotebookMutation.mutate({ name: newNotebookName.trim() });
  };

  const handleCreateTag = () => {
    if (!newTagName.trim()) return;
    createTagMutation.mutate({ name: newTagName.trim(), color: newTagColor });
  };

  if (sidebarCollapsed) {
    return (
      <div className="w-16 bg-slate-800 border-r border-slate-700 flex flex-col">
        <button
          onClick={toggleSidebar}
          className="p-4 text-slate-400 hover:text-white transition"
        >
          <Menu className="w-6 h-6" />
        </button>
        <button
          onClick={onCreateNote}
          className="p-4 text-indigo-400 hover:text-indigo-300 transition"
          title="新建笔记"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col h-full">
      {/* 头部 */}
      <div className="p-4 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">📝</span>
          <span className="font-semibold text-white">PubNote</span>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-1 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 新建笔记按钮 */}
      <div className="p-3">
        <button
          onClick={onCreateNote}
          className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center justify-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          新建笔记
        </button>
      </div>

      {/* 导航列表 */}
      <nav className="flex-1 overflow-y-auto">
        {/* 全部笔记 */}
        <button
          onClick={() => {
            setSelectedNotebookId(null);
            setSelectedTagId(null);
            setViewMode('all');
          }}
          className={`w-full px-4 py-2 flex items-center gap-3 text-left transition ${
            viewMode === 'all' && !selectedNotebookId && !selectedTagId
              ? 'bg-slate-700 text-white'
              : 'text-slate-300 hover:bg-slate-700/50'
          }`}
        >
          <FileText className="w-4 h-4" />
          全部笔记
        </button>

        {/* 已归档 */}
        <button
          onClick={() => setViewMode('archived')}
          className={`w-full px-4 py-2 flex items-center gap-3 text-left transition ${
            viewMode === 'archived'
              ? 'bg-slate-700 text-white'
              : 'text-slate-300 hover:bg-slate-700/50'
          }`}
        >
          <Archive className="w-4 h-4" />
          已归档
        </button>

        {/* 回收站 */}
        <button
          onClick={() => setViewMode('trash')}
          className={`w-full px-4 py-2 flex items-center gap-3 text-left transition ${
            viewMode === 'trash'
              ? 'bg-slate-700 text-white'
              : 'text-slate-300 hover:bg-slate-700/50'
          }`}
        >
          <Trash2 className="w-4 h-4" />
          回收站
        </button>

        {/* 分割线 */}
        <div className="my-2 border-t border-slate-700" />

        {/* 笔记本 */}
        <div>
          <button
            onClick={() => setNotebooksExpanded(!notebooksExpanded)}
            className="w-full px-4 py-2 flex items-center justify-between text-slate-400 hover:text-white transition"
          >
            <div className="flex items-center gap-2">
              <Book className="w-4 h-4" />
              <span className="text-sm font-medium">笔记本</span>
            </div>
            {notebooksExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>

          {notebooksExpanded && (
            <div className="ml-4">
              {notebooks.map((notebook) => (
                <button
                  key={notebook.id}
                  onClick={() => setSelectedNotebookId(notebook.id)}
                  className={`w-full px-4 py-1.5 flex items-center gap-2 text-left text-sm transition ${
                    selectedNotebookId === notebook.id
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-300 hover:bg-slate-700/50'
                  }`}
                >
                  <Folder className="w-3.5 h-3.5" />
                  {notebook.name}
                </button>
              ))}

              {/* 新建笔记本 */}
              {showNewNotebook ? (
                <div className="px-4 py-2">
                  <input
                    type="text"
                    value={newNotebookName}
                    onChange={(e) => setNewNotebookName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateNotebook();
                      if (e.key === 'Escape') setShowNewNotebook(false);
                    }}
                    placeholder="笔记本名称"
                    className="w-full px-2 py-1 text-sm bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    autoFocus
                  />
                </div>
              ) : (
                <button
                  onClick={() => setShowNewNotebook(true)}
                  className="w-full px-4 py-1.5 flex items-center gap-2 text-slate-400 hover:text-white text-sm transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  新建笔记本
                </button>
              )}
            </div>
          )}
        </div>

        {/* 标签 */}
        <div className="mt-2">
          <button
            onClick={() => setTagsExpanded(!tagsExpanded)}
            className="w-full px-4 py-2 flex items-center justify-between text-slate-400 hover:text-white transition"
          >
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4" />
              <span className="text-sm font-medium">标签</span>
            </div>
            {tagsExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>

          {tagsExpanded && (
            <div className="ml-4">
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => setSelectedTagId(tag.id)}
                  className={`w-full px-4 py-1.5 flex items-center gap-2 text-left text-sm transition ${
                    selectedTagId === tag.id
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-300 hover:bg-slate-700/50'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: tag.color }}
                  />
                  {tag.name}
                </button>
              ))}

              {/* 新建标签 */}
              {showNewTag ? (
                <div className="px-4 py-2 space-y-2">
                  <input
                    type="text"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateTag();
                      if (e.key === 'Escape') setShowNewTag(false);
                    }}
                    placeholder="标签名称"
                    className="w-full px-2 py-1 text-sm bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    autoFocus
                  />
                  <input
                    type="color"
                    value={newTagColor}
                    onChange={(e) => setNewTagColor(e.target.value)}
                    className="w-full h-8 rounded cursor-pointer"
                  />
                </div>
              ) : (
                <button
                  onClick={() => setShowNewTag(true)}
                  className="w-full px-4 py-1.5 flex items-center gap-2 text-slate-400 hover:text-white text-sm transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  新建标签
                </button>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* 底部用户信息 */}
      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {user?.username?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
            <span className="text-sm text-slate-300">{user?.username}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate({ to: '/settings' })}
              className="p-2 text-slate-400 hover:text-white transition rounded"
              title="设置"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-400 transition rounded"
              title="退出登录"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

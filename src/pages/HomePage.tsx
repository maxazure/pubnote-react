import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from '../components/Sidebar';
import { NoteList } from '../components/NoteList';
import { NoteEditor } from '../components/NoteEditor';
import { authApi } from '../lib/apiServices';
import { useAuthStore } from '../stores/authStore';
import { useAppStore } from '../stores/appStore';
import { useNavigate } from '@tanstack/react-router';

export function HomePage() {
  const navigate = useNavigate();
  const { token, setUser, logout } = useAuthStore();
  const isAuthenticated = !!token;
  useAppStore();
  
  const [selectedNoteId, setSelectedNoteId] = useState<number | undefined>();
  const [isNewNote, setIsNewNote] = useState(false);

  // 获取用户信息
  const { data: user, isError } = useQuery({
    queryKey: ['currentUser'],
    queryFn: authApi.getCurrentUser,
    enabled: isAuthenticated,
    retry: false,
  });

  // 设置用户信息
  useEffect(() => {
    if (user) {
      setUser(user);
    }
  }, [user, setUser]);

  // 如果获取用户失败，跳转登录
  useEffect(() => {
    if (isError) {
      logout();
      navigate({ to: '/login' });
    }
  }, [isError, logout, navigate]);

  // 如果未登录，跳转登录页
  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: '/login' });
    }
  }, [isAuthenticated, navigate]);

  // 创建新笔记
  const handleCreateNote = () => {
    setSelectedNoteId(undefined);
    setIsNewNote(true);
  };

  // 选择笔记
  const handleSelectNote = (noteId: number) => {
    setSelectedNoteId(noteId);
    setIsNewNote(false);
  };

  // 笔记创建后
  const handleNoteCreated = (noteId: number) => {
    setSelectedNoteId(noteId);
    setIsNewNote(false);
  };

  // 笔记删除后
  const handleNoteDeleted = () => {
    setSelectedNoteId(undefined);
    setIsNewNote(false);
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="h-screen flex bg-slate-900">
      {/* 侧边栏 */}
      <Sidebar onCreateNote={handleCreateNote} />
      
      {/* 笔记列表 */}
      <NoteList
        onSelectNote={handleSelectNote}
        selectedNoteId={selectedNoteId}
      />
      
      {/* 笔记编辑器 */}
      <NoteEditor
        key={selectedNoteId || (isNewNote ? 'new' : 'empty')}
        noteId={selectedNoteId}
        isNewNote={isNewNote}
        onNoteCreated={handleNoteCreated}
        onNoteDeleted={handleNoteDeleted}
      />
    </div>
  );
}

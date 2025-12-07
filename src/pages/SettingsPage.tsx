import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  Key,
  User,
  Shield,
  Database,
  HardDrive,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { authApi, systemApi } from '../lib/apiServices';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';

export function SettingsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 获取健康状态
  const { data: health, isLoading: isLoadingHealth } = useQuery({
    queryKey: ['health'],
    queryFn: systemApi.health,
  });

  // 修改密码
  const changePasswordMutation = useMutation({
    mutationFn: () =>
      authApi.changePassword({ old_password: oldPassword, new_password: newPassword }),
    onSuccess: () => {
      toast.success('密码修改成功');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: () => {
      toast.error('密码修改失败，请检查旧密码是否正确');
    },
  });

  // 手动备份
  const backupMutation = useMutation({
    mutationFn: systemApi.backup,
    onSuccess: (data) => {
      toast.success(`备份成功: ${data.filename}`);
    },
    onError: () => {
      toast.error('备份失败');
    },
  });

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error('请填写所有密码字段');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('两次输入的新密码不一致');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('新密码长度至少为 6 位');
      return;
    }
    changePasswordMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* 头部 */}
      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <button
            onClick={() => navigate({ to: '/' })}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-5 h-5" />
            返回
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-white mb-8">设置</h1>

        <div className="space-y-8">
          {/* 用户信息 */}
          <section className="bg-slate-800 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">用户信息</h2>
                <p className="text-sm text-slate-400">查看您的账户信息</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-slate-700">
                <span className="text-slate-400">用户名</span>
                <span className="text-white">{user?.username}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-slate-700">
                <span className="text-slate-400">用户 ID</span>
                <span className="text-white">{user?.id}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-slate-400">状态</span>
                <span className={`flex items-center gap-1 ${user?.is_active ? 'text-green-400' : 'text-red-400'}`}>
                  {user?.is_active ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      活跃
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4" />
                      已禁用
                    </>
                  )}
                </span>
              </div>
            </div>
          </section>

          {/* 修改密码 */}
          <section className="bg-slate-800 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center">
                <Key className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">修改密码</h2>
                <p className="text-sm text-slate-400">更新您的账户密码</p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  当前密码
                </label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="请输入当前密码"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  新密码
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="请输入新密码（至少 6 位）"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  确认新密码
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="请再次输入新密码"
                />
              </div>

              <button
                type="submit"
                disabled={changePasswordMutation.isPending}
                className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition flex items-center justify-center gap-2"
              >
                {changePasswordMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    保存中...
                  </>
                ) : (
                  '保存密码'
                )}
              </button>
            </form>
          </section>

          {/* 系统状态 */}
          <section className="bg-slate-800 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">系统状态</h2>
                <p className="text-sm text-slate-400">查看服务运行状态</p>
              </div>
            </div>

            {isLoadingHealth ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
              </div>
            ) : health ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-400">服务状态</span>
                  </div>
                  <span className={`flex items-center gap-1 ${health.status === 'ok' || health.status === 'healthy' ? 'text-green-400' : 'text-red-400'}`}>
                    {health.status === 'ok' || health.status === 'healthy' ? (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        正常
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4" />
                        异常
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-400">数据库</span>
                  </div>
                  <span className={`flex items-center gap-1 ${health.database === 'connected' || health.database === 'healthy' ? 'text-green-400' : 'text-red-400'}`}>
                    {health.database === 'connected' || health.database === 'healthy' ? (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        已连接
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4" />
                        断开
                      </>
                    )}
                  </span>
                </div>
                {health.upload_dir && (
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-400">上传目录</span>
                    </div>
                    <span className={`flex items-center gap-1 ${health.upload_dir === 'ready' ? 'text-green-400' : 'text-red-400'}`}>
                      {health.upload_dir === 'ready' ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          就绪
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4" />
                          未就绪
                        </>
                      )}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-400">无法获取系统状态</p>
            )}
          </section>

          {/* 数据备份 */}
          <section className="bg-slate-800 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                <Database className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">数据备份</h2>
                <p className="text-sm text-slate-400">手动触发数据库备份</p>
              </div>
            </div>

            <p className="text-slate-400 mb-4">
              点击下方按钮立即创建数据库备份。备份文件将保存在服务器的备份目录中。
            </p>

            <button
              onClick={() => backupMutation.mutate()}
              disabled={backupMutation.isPending}
              className="w-full py-2 px-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition flex items-center justify-center gap-2"
            >
              {backupMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  备份中...
                </>
              ) : (
                '立即备份'
              )}
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}

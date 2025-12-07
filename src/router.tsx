import {
  createRouter,
  createRoute,
  createRootRoute,
  Outlet,
} from '@tanstack/react-router';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SettingsPage } from './pages/SettingsPage';

// 创建根路由
const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

// 首页路由
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

// 登录页路由
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});

// 设置页路由
const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage,
});

// 路由树
const routeTree = rootRoute.addChildren([indexRoute, loginRoute, settingsRoute]);

// 创建路由器
export const router = createRouter({ routeTree });

// 类型声明
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

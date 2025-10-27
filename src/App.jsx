import { NavLink, Route, Routes } from 'react-router-dom';
import { DataProvider, useDataContext } from './context/DataContext.jsx';
import ScriptGenerationPage from './pages/ScriptGenerationPage.jsx';
import VideoGenerationPage from './pages/VideoGenerationPage.jsx';
import PointsCenterPage from './pages/PointsCenterPage.jsx';
import DigitalHumanPage from './pages/DigitalHumanPage.jsx';
import MyCenterPage from './pages/MyCenterPage.jsx';
import AdminPanelPage from './pages/AdminPanelPage.jsx';
import { formatDate } from './utils/formatters.js';

const routes = [
  { path: '/', label: '脚本生成', element: <ScriptGenerationPage /> },
  { path: '/video-generation', label: '视频生成', element: <VideoGenerationPage /> },
  { path: '/points-center', label: '积分管理', element: <PointsCenterPage /> },
  { path: '/digital-humans', label: '数字人管理', element: <DigitalHumanPage /> },
  { path: '/my', label: '我的', element: <MyCenterPage /> },
  { path: '/admin', label: '后台管理', element: <AdminPanelPage /> },
];

const Sidebar = () => {
  const {
    user: {
      name,
      points,
      membership: { level, expiry } = {},
    },
  } = useDataContext();

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar__title">数字人视频运营平台</div>
        <div className="list" style={{ marginTop: '16px' }}>
          <div className="list-item">
            <strong>当前用户</strong>
            <span className="muted">{name}</span>
          </div>
          <div className="list-item">
            <strong>可用积分</strong>
            <span className="highlight">{points}</span>
          </div>
          <div className="list-item">
            <strong>会员等级</strong>
            <span>{level || '未开通'}</span>
            {expiry && <span className="muted">到期：{formatDate(expiry)}</span>}
          </div>
        </div>
      </div>
      <nav className="nav-links">
        {routes.map((route) => (
          <NavLink
            key={route.path}
            to={route.path}
            className={({ isActive }) => (isActive ? 'active' : undefined)}
            end={route.path === '/'}
          >
            {route.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

const Layout = () => (
  <div className="app-shell">
    <Sidebar />
    <main className="main-content">
      <Routes>
        {routes.map((route) => (
          <Route key={route.path} path={route.path} element={route.element} />)
        )}
        <Route path="*" element={<ScriptGenerationPage />} />
      </Routes>
    </main>
  </div>
);

const App = () => (
  <DataProvider>
    <Layout />
  </DataProvider>
);

export default App;

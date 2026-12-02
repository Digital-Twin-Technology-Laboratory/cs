import { App, Dropdown, Layout, Menu, Button, Tag, Tooltip } from 'antd';
import { DownOutlined, LogoutOutlined, SettingOutlined, UserOutlined } from '@ant-design/icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { useEffect } from 'react';
import SiteGuide from '../components/SiteGuide';
import { getGuideModules } from '../siteGuide';

export default function AppLayout() {
  const { user, site, checkQuota, refresh, logout } = useAuth();
  const { message } = App.useApp();
  const loc = useLocation();
  const nav = useNavigate();
  const selected = '/' + (loc.pathname.split('/')[1] || 'courses');

  useEffect(() => {
    const load = () => refresh().catch((e) => message.error(e.message));
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [loc.pathname, refresh, message]);

  const guide = getGuideModules(user!);
  const items = guide.filter((module) => module.inHeader !== false)
    .map(({ path, title }) => ({ key: path, label: <Link to={path}>{title}</Link> }));

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header className="app-header">
        <Link to="/" className="brand">
          <span className="brand-title">{site?.siteName}</span>
        </Link>
        <Menu mode="horizontal" selectedKeys={[selected]} items={items} />
        <SiteGuide modules={guide} />
        {checkQuota && (
          <Tooltip title={`今日已完成 ${checkQuota.used} 次，排队或检查中 ${checkQuota.pending} 份。基础额度每天 5 次，管理员今日追加 ${checkQuota.bonus} 次；失败不计次，次日恢复基础额度。`}>
            <Tag color={checkQuota.remaining ? 'blue' : 'orange'} style={{ marginInlineEnd: 0, whiteSpace: 'nowrap' }} aria-live="polite">
              今日剩余 {checkQuota.remaining}/{checkQuota.limit} 次
            </Tag>
          </Tooltip>
        )}
        <Dropdown
          menu={{
            items: [
              { key: 'profile', icon: <SettingOutlined />, label: '个人设置', onClick: () => nav('/profile') },
              { type: 'divider' },
              {
                key: 'logout',
                icon: <LogoutOutlined />,
                label: '退出登录',
                onClick: async () => {
                  await logout();
                  nav('/login');
                },
              },
            ],
          }}
        >
          <Button type="text" icon={<UserOutlined />} aria-label="账号菜单">
            <span className="brand-text">{user?.name || user?.username}</span> <DownOutlined className="app-account-caret" style={{ fontSize: 10 }} />
          </Button>
        </Dropdown>
      </Layout.Header>
      <Layout.Content>
        <Outlet />
      </Layout.Content>
    </Layout>
  );
}

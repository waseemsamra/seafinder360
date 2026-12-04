import Link from "next/link";

interface UserLayoutProps {
  children: React.ReactNode;
  user?: {
    username?: string;
    full_name?: string;
    role_id?: number;
  };
  activePage?: string;
  menuItems?: Array<{
    label: string;
    href: string;
    icon?: React.ReactNode;
    activeKey?: string;
  }>;
}

export default function UserLayout({ children, user, activePage = "dashboard", menuItems }: UserLayoutProps) {
  const handleLogout = async () => {
    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {}
    window.location.href = "/";
  };

  const defaultItems = [
    {
      label: "Dashboard",
      href: "#",
      activeKey: "dashboard",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
      )
    }
  ];

  const items = menuItems || defaultItems;

  return (
    <>
      <style jsx global>{`
        :root {
          --primary-navy: #1A222C;
          --primary-hover: #2A3543;
          --gold-accent: #C4A87C;
          --gold-light: #F9F6F0;
          --gold-hover: #b0956a;
          --sidebar-bg: #FFFFFF;
          --bg-color: #F8F9FA;
          --text-main: #1F2937;
          --text-muted: #6B7280;
          --border-color: #E5E7EB;
          --active-bg: #F9F6F0;
          --active-text: #1A222C;
          --topbar-bg: #FFFFFF;
          --font-sans: 'Inter', sans-serif;
          --font-serif: 'Playfair Display', serif;
        }
        * { margin: 0; padding: 0; box-sizing: border-box; font-family: var(--font-sans); }
        html, body { height: 100%; margin: 0; padding: 0; }
        body { background-color: var(--bg-color); color: var(--text-main); }
      `}</style>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@400;600;700&display=swap" rel="stylesheet" />
      
      <div className="admin-container">
        <header className="topbar">
          <div className="topbar-left">
            <div className="logo-area">
              <div className="logo-title">SeaFinder360</div>
              <div className="logo-subtitle">{user?.role_id === 4 ? 'Agent Portal' : user?.role_id === 5 ? 'Staff Portal' : 'User Portal'}</div>
            </div>
          </div>
          <div className="topbar-right">
            <div className="user-profile">
              <div className="avatar">{user?.role_id === 4 ? 'A' : user?.role_id === 5 ? 'S' : 'U'}</div>
              <div className="user-info">
                <span className="user-name">{user?.username || user?.full_name || (user?.role_id === 4 ? 'Agent' : user?.role_id === 5 ? 'Staff' : 'User')}</span>
                <span className="user-email">{user?.role_id === 4 ? 'Agent' : user?.role_id === 5 ? 'Staff' : 'User'}</span>
              </div>
              <button onClick={handleLogout} style={{ marginLeft: '10px', padding: '6px 12px', cursor: 'pointer', background: 'transparent', border: '1px solid #ddd', borderRadius: '4px' }}>Logout</button>
            </div>
          </div>
        </header>
        <div className="main-layout">
          <aside className="sidebar">
            <nav className="nav-menu">
              {items.map((item, idx) => (
                <Link key={idx} href={item.href} className={`nav-item ${(item.activeKey || item.label.toLowerCase()) === activePage ? 'active' : ''}`}>
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="content-area">{children}</main>
        </div>
      </div>
      <style jsx>{`
        .admin-container { min-height: 100vh; display: flex; flex-direction: column; background: var(--bg-color); }
        .topbar { background: var(--topbar-bg); border-bottom: 1px solid var(--border-color); padding: 0 30px; height: 70px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
        .topbar-left { display: flex; align-items: center; }
        .logo-area { display: flex; flex-direction: column; }
        .logo-title { font-family: var(--font-serif); font-size: 22px; font-weight: 700; color: var(--primary-navy); line-height: 1.2; }
        .logo-subtitle { font-size: 11px; color: var(--gold-accent); text-transform: uppercase; letter-spacing: 0.1em; margin-top: 2px; }
        .topbar-right { display: flex; align-items: center; }
        .user-profile { display: flex; align-items: center; gap: 12px; }
        .avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-navy) 0%, #2A3543 100%); color: white; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; }
        .user-info { display: flex; flex-direction: column; }
        .user-name { font-size: 14px; font-weight: 600; color: var(--text-main); }
        .user-email { font-size: 12px; color: var(--text-muted); }
        .main-layout { display: flex; flex: 1; }
        .sidebar { width: 260px; background: var(--sidebar-bg); border-right: 1px solid var(--border-color); padding: 20px 0; min-height: calc(100vh - 70px); }
        .nav-menu { display: flex; flex-direction: column; gap: 4px; padding: 0 12px; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; color: var(--text-muted); text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: 500; transition: all 0.2s ease; }
        .nav-item:hover { background: var(--bg-color); color: var(--text-main); }
        .nav-item.active { background: var(--active-bg); color: var(--active-text); font-weight: 600; }
        .content-area { flex: 1; padding: 30px; overflow-x: auto; }
      `}</style>
    </>
  );
}

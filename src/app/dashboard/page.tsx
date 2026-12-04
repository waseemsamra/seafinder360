"use client";

import UserLayout from "@/components/UserLayout";

const userMenu = [
  { label: "Dashboard", href: "/dashboard", activeKey: "dashboard", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg> },
  { label: "My Bookings", href: "/dashboard/bookings", activeKey: "bookings", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg> },
  { label: "Profile", href: "/dashboard/profile", activeKey: "profile", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg> },
];

export default function UserDashboard() {
  return (
    <UserLayout activePage="dashboard" menuItems={userMenu} user={{ role_id: 2 }}>
      <div style={{ padding: '20px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 600 }}>User Dashboard</h1>
      </div>
    </UserLayout>
  );
}

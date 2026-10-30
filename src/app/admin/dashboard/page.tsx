"use client";

import AdminLayout from "@/components/AdminLayout";
import DashboardContent from "@/components/DashboardContent";

export default function AdminDashboardPage() {
  return (
    <AdminLayout user={{ username: 'Admin User' }} activePage="dashboard">
      <DashboardContent />
    </AdminLayout>
  );
}

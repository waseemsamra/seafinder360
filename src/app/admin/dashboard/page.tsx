"use client";

import AdminLayout from "@/components/AdminLayout";
import DashboardContent from "@/components/DashboardContent";

export default function AdminDashboardPage() {
  return (
    <AdminLayout activePage="dashboard">
      <DashboardContent />
    </AdminLayout>
  );
}

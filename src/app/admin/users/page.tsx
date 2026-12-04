"use client";

import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";

interface User {
  id: string;
  email: string;
  username: string;
  full_name: string;
  role_id: number;
  phone?: string;
  created_at: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [form, setForm] = useState({ email: '', password: '', full_name: '', username: '', role_id: 2, phone: '' });
  const [newPass, setNewPass] = useState('');
  const [editForm, setEditForm] = useState({ id: '', email: '', full_name: '', username: '', phone: '', role_id: 2 });

  const fetchUsers = async () => {
    const res = await fetch('/api/admin/users');
    const data = await res.json();
    setUsers(data.users || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.error) { alert(data.error); return; }
    setShowModal(false);
    setForm({ email: '', password: '', full_name: '', username: '', role_id: 2, phone: '' });
    fetchUsers();
  };

  const updateRole = async (id: string, role_id: number) => {
    await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, role_id }),
    });
    fetchUsers();
  };

  const openEdit = (user: User) => {
    setEditForm({
      id: user.id,
      email: user.email || '',
      full_name: user.full_name || '',
      username: user.username || '',
      phone: user.phone || '',
      role_id: user.role_id,
    });
    setShowEditModal(true);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    });
    const data = await res.json();
    if (data.error) { alert(data.error); return; }
    setShowEditModal(false);
    fetchUsers();
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    const res = await fetch('/api/admin/users/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: selectedUser.id, password: newPass }),
    });
    const data = await res.json();
    if (data.error) { alert(data.error); return; }
    alert('Password updated');
    setShowPassModal(false);
    setNewPass('');
  };

  const deleteUser = async (id: string) => {
    if (!confirm('Delete this user?')) return;
    await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' });
    fetchUsers();
  };

  return (
    <AdminLayout activePage="users">
      <div style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 600 }}>Users</h1>
          <button onClick={() => setShowModal(true)} style={{ padding: '10px 20px', background: '#1A222C', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Add User
          </button>
        </div>

        {loading ? (
          <div>Loading...</div>
        ) : (
          <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9f9f9', borderBottom: '1px solid #e5e7eb' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>Username</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>Full Name</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>Email</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>Phone</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>Role</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '12px 16px' }}>{user.username || '-'}</td>
                    <td style={{ padding: '12px 16px' }}>{user.full_name || '-'}</td>
                    <td style={{ padding: '12px 16px' }}>{user.email}</td>
                    <td style={{ padding: '12px 16px' }}>{user.phone || '-'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <select value={user.role_id} onChange={(e) => updateRole(user.id, Number(e.target.value))} style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #ddd' }}>
                        <option value={1}>Admin</option>
                        <option value={2}>User</option>
                        <option value={3}>Vendor</option>
                        <option value={4}>Agent</option>
                        <option value={5}>Staff</option>
                      </select>
                    </td>
                    <td style={{ padding: '12px 16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => openEdit(user)} style={{ padding: '6px 12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => { setSelectedUser(user); setShowPassModal(true); }} style={{ padding: '6px 12px', background: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Change Password</button>
                      <button onClick={() => deleteUser(user.id)} style={{ padding: '6px 12px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '8px', width: '100%', maxWidth: '500px' }}>
              <h2 style={{ marginBottom: '20px' }}>Add User</h2>
              <form onSubmit={createUser}>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Username</label>
                  <input value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Full Name</label>
                  <input value={form.full_name} onChange={(e) => setForm({...form, full_name: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Password</label>
                  <input type="password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Phone</label>
                  <input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Role</label>
                  <select value={form.role_id} onChange={(e) => setForm({...form, role_id: Number(e.target.value)})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}>
                    <option value={1}>Admin</option>
                    <option value={2}>User</option>
                    <option value={3}>Vendor</option>
                    <option value={4}>Agent</option>
                    <option value={5}>Staff</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" style={{ flex: 1, padding: '10px', background: '#1A222C', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Create</button>
                  <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', background: '#f3f4f6', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showEditModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '8px', width: '100%', maxWidth: '500px' }}>
              <h2 style={{ marginBottom: '20px' }}>Edit User</h2>
              <form onSubmit={saveEdit}>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Username</label>
                  <input value={editForm.username} onChange={(e) => setEditForm({...editForm, username: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Full Name</label>
                  <input value={editForm.full_name} onChange={(e) => setEditForm({...editForm, full_name: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Email</label>
                  <input type="email" value={editForm.email} onChange={(e) => setEditForm({...editForm, email: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Phone</label>
                  <input value={editForm.phone} onChange={(e) => setEditForm({...editForm, phone: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Role</label>
                  <select value={editForm.role_id} onChange={(e) => setEditForm({...editForm, role_id: Number(e.target.value)})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}>
                    <option value={1}>Admin</option>
                    <option value={2}>User</option>
                    <option value={3}>Vendor</option>
                    <option value={4}>Agent</option>
                    <option value={5}>Staff</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" style={{ flex: 1, padding: '10px', background: '#1A222C', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Save</button>
                  <button type="button" onClick={() => setShowEditModal(false)} style={{ flex: 1, padding: '10px', background: '#f3f4f6', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showPassModal && selectedUser && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '8px', width: '100%', maxWidth: '400px' }}>
              <h2 style={{ marginBottom: '20px' }}>Change Password for {selectedUser.username}</h2>
              <form onSubmit={changePassword}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>New Password</label>
                  <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" style={{ flex: 1, padding: '10px', background: '#1A222C', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Update</button>
                  <button type="button" onClick={() => { setShowPassModal(false); setNewPass(''); }} style={{ flex: 1, padding: '10px', background: '#f3f4f6', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

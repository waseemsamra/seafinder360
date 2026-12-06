"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";

export default function WatersportsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ title: "", image_url: "", link: "" });
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    const res = await fetch('/api/admin/watersports');
    const data = await res.json();
    setItems(data.items || []);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/watersports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data = await res.json();
    if (data.error) { alert(data.error); return; }
    setForm({ title: "", image_url: "", link: "" });
    fetchItems();
  };

  const del = async (id: any) => {
    if (!confirm('Delete?')) return;
    await fetch(`/api/admin/watersports?id=${id}`, { method: 'DELETE' });
    fetchItems();
  };

  return (
    <AdminLayout activePage="watersports">
      <div style={{ padding: '20px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 600, marginBottom: '20px' }}>Watersports & Adventure</h1>
        <form onSubmit={add} style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px', flex: 1, minWidth: '150px' }} />
          <input placeholder="Image URL" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px', flex: 2, minWidth: '200px' }} />
          <input placeholder="Redirect Link" value={form.link} onChange={e => setForm({ ...form, link: e.target.value })} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px', flex: 2, minWidth: '200px' }} />
          <button type="submit" style={{ padding: '10px 20px', background: '#1A222C', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Add</button>
        </form>
        {loading ? <div>Loading...</div> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 280px)', gap: '16px' }}>
            {items.map(item => (
              <div key={item.id} style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <img src={item.image_url} alt={item.title} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                <div style={{ padding: '12px' }}>
                  <div style={{ fontWeight: 600, marginBottom: '4px' }}>{item.title}</div>
                  <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '8px', wordBreak: 'break-all' }}>{item.link}</div>
                  <button onClick={() => del(item.id)} style={{ padding: '6px 12px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

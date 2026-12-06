"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";

export default function WSActivitiesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", type: "Jet Ski", price: "", guests: "", image: "", description: "" });
  const [loading, setLoading] = useState(true);
  const fetchItems = async () => { const r = await fetch('/api/admin/watersports-activities'); const d = await r.json(); setItems(d.items || []); setLoading(false); };
  useEffect(() => { fetchItems(); }, []);
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/admin/watersports-activities', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const d = await r.json();
    if (d.error) { alert(d.error); return; }
    window.location.href = `/admin/watersports-activities/${d.item.id}`;
  };
  const del = async (id: any) => { if (!confirm('Delete?')) return; await fetch(`/api/admin/watersports-activities?id=${id}`, { method: 'DELETE' }); fetchItems(); };
  return (
    <AdminLayout activePage="ws-activities">
      <div style={{ padding: '20px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 600, marginBottom: '20px' }}>Watersports Activities</h1>
        <form onSubmit={add} style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px', flex: 1, minWidth: '150px' }} />
          <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}><option>Jet Ski</option><option>Banana Boat</option><option>Parasailing</option><option>Flyboard</option></select>
          <input placeholder="Price/hr" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px', width: '100px' }} />
          <input placeholder="Guests" type="number" value={form.guests} onChange={e => setForm({ ...form, guests: e.target.value })} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px', width: '80px' }} />
          <input placeholder="Image URL" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px', flex: 2, minWidth: '200px' }} />
          <input placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px', flex: 2, minWidth: '200px' }} />
          <button type="submit" style={{ padding: '10px 20px', background: '#1A222C', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Add</button>
        </form>
        {loading ? <div>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
            <thead><tr><th style={{ padding: '10px', textAlign: 'left' }}>Name</th><th>Type</th><th>Price</th><th>Guests</th><th></th></tr></thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{item.name}</td>
                  <td style={{ padding: '10px' }}>{item.type}</td>
                  <td style={{ padding: '10px' }}>AED {item.price}</td>
                  <td style={{ padding: '10px' }}>{item.guests}</td>
                  <td style={{ padding: '10px' }}><button onClick={()=>{ window.location.href = `/admin/watersports-activities/${item.id}`; }} style={{ padding: '6px 12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '6px' }}>Edit</button><button onClick={() => del(item.id)} style={{ padding: '6px 12px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}

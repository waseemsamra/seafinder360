"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function WatersportsPage() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    fetch('/api/admin/watersports').then(r => r.json()).then(d => setItems(d.items || []));
  }, []);
  return (
    <div style={{ padding: '40px 20px', maxWidth: '1400px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2.4rem', fontFamily: "'Playfair Display', serif", marginBottom: '20px' }}>Watersports & Adventure</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 280px)', gap: '16px' }}>
        {items.map(item => (
          <Link key={item.id} href={item.link || '#'} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <img src={item.image_url} alt={item.title} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
              <div style={{ padding: '12px' }}>
                <div style={{ fontWeight: 700, marginBottom: '4px' }}>{item.title}</div>
                <div style={{ fontSize: '12px', color: '#2C7A7B' }}>Book Now →</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

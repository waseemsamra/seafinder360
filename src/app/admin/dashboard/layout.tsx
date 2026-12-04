"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const check = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.replace('/admin/login');
        return;
      }
      const { data: profile } = await supabase.from('profiles').select('role_id').eq('id', user.id).single();
      if (profile?.role_id !== 1) {
        await supabase.auth.signOut();
        window.location.replace('/admin/login');
        return;
      }
      setOk(true);
    };
    check();
  }, []);

  if (!ok) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh'}}>Loading...</div>;
  return <>{children}</>;
}

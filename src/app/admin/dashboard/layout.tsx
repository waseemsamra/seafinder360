"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const check = async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        router.replace('/login');
        return;
      }
      const { data: profile } = await supabase.from('profiles').select('role_id').eq('id', session.user.id).maybeSingle();
      if (profile?.role_id !== 1) {
        router.replace('/');
        return;
      }
      setOk(true);
    };
    check();
  }, [router]);

  if (!ok) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh'}}>Loading...</div>;
  return <>{children}</>;
}

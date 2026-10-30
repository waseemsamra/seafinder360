"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    if (typeof window !== 'undefined') {
      router.push('/login');
    }
  }, [router]);
  return null;
}

import { redirect } from 'next/navigation';

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  redirect('/login');
}

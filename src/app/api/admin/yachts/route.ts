import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/rbac";
import { createClient } from "@supabase/supabase-js";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key);
}

export async function GET() {
  try {
    const auth = await requireAdmin();
    if ('error' in auth) return auth.error;
    const supabase = getAdminClient();
    const { data, error } = await supabase.from('yachts').select('*').order('id', { ascending: true });
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if ('error' in auth) return auth.error;
    const supabase = getAdminClient();
    const body = await req.json();
    const payload: any = {
      name: body.name,
      type: body.type,
      guests: body.guests ? Number(body.guests) : null,
      length: body.length_ft ? Number(body.length_ft) : body.length ? Number(body.length) : null,
      length_ft: body.length_ft ? Number(body.length_ft) : null,
      cabins: body.cabins ? Number(body.cabins) : null,
      price: body.price ? Number(body.price) : null,
      location: body.location || body.marina || null,
      marina: body.marina || body.location || null,
      img: body.img || body.gallery?.[0] || null,
    };
    if (Array.isArray(body.gallery)) {
      payload.amenities = { gallery: body.gallery, images: body.gallery };
    }
    const { data, error } = await supabase.from('yachts').insert(payload).select().single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await requireAdmin();
    if ('error' in auth) return auth.error;
    const supabase = getAdminClient();
    const body = await req.json();
    const updates = Array.isArray(body) ? body : [body];
    for (const u of updates) {
      if (!u.id) continue;
      const { error } = await supabase.from('yachts').update({ price: Number(u.price) }).eq('id', u.id);
      if (error) throw error;
    }
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

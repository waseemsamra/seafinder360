import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
function getClient() { return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!) }
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try { const {id}=await params; const s=getClient(); const {data,error}=await s.from('watersports_activities').select('*').eq('id',id).maybeSingle(); if(error) throw error; return NextResponse.json({data}) }
  catch(e:any){return NextResponse.json({error:e.message},{status:500})}
}
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const {id}=await params; const s=getClient(); const body=await req.json();
    const payload:any={name:body.name,type:body.type,price:body.price?Number(body.price):null,guests:body.guests?Number(body.guests):null,image:body.img||body.image||null,description:body.description};
    if(Array.isArray(body.gallery)) payload.amenities={gallery:body.gallery,images:body.gallery};
    const {data,error}=await s.from('watersports_activities').update(payload).eq('id',id).select().single();
    if(error) throw error; return NextResponse.json({data})
  } catch(e:any){return NextResponse.json({error:e.message},{status:500})}
}
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try { const {id}=await params; const s=getClient(); const {error}=await s.from('watersports_activities').delete().eq('id',id); if(error) throw error; return NextResponse.json({ok:true}) }
  catch(e:any){return NextResponse.json({error:e.message},{status:500})}
}

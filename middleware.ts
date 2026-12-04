import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const PROTECTED_ADMIN = ['/admin']
const PROTECTED_ADMIN_PREFIX = ['/admin/']
const PUBLIC_ROUTES = ['/login', '/auth', '/api/auth']

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow public routes
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  let res = NextResponse.next({
    request: {
      headers: req.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
          cookiesToSet.forEach(({ name, value, options }) => {
            req.cookies.set(name, value)
          })
          res = NextResponse.next({
            request: {
              headers: req.headers,
            },
          })
          cookiesToSet.forEach(({ name, value, options }) => {
            res.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isAdminRoute =
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    PROTECTED_ADMIN.some((p) => pathname === p) ||
    PROTECTED_ADMIN_PREFIX.some((p) => pathname.startsWith(p))

  if (isAdminRoute) {
    if (!user) {
      const redirectUrl = new URL('/login', req.url)
      redirectUrl.searchParams.set('redirectTo', pathname)
      return NextResponse.redirect(redirectUrl)
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role_id, status')
      .eq('id', user.id)
      .single()

    if (!profile || profile.role_id !== 1 || profile.status === 'suspended' || profile.status === 'banned') {
      await supabase.auth.signOut()
      return NextResponse.redirect(new URL('/login', req.url))
    }

    return res
  }

  // Protect API routes
  if (pathname.startsWith('/api/admin')) {
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role_id, status')
      .eq('id', user.id)
      .single()

    if (!profile || profile.role_id !== 1 || profile.status === 'suspended' || profile.status === 'banned') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return res
  }

  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}

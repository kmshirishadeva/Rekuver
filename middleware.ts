import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: any) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  // Try to get user from session first
  const { data: { session }, error: sessionError } = await supabase.auth.getSession()
  console.log('🛡️ Middleware: Session check:', { session: !!session, error: sessionError })
  
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser()

  console.log('🛡️ Middleware: User check for', request.nextUrl.pathname, 'User:', !!user, user?.id)
  console.log('🛡️ Middleware: User error:', userError)
  console.log('🛡️ Middleware: Request URL:', request.url)
  console.log('🛡️ Middleware: Next URL:', request.nextUrl.toString())

        // NOTE: Do not block dashboard routes in middleware since sessions are stored in localStorage on client.
        // Client-side auth context will handle redirects based on session.
        // Previously we redirected unauthenticated users here, which caused loops when cookies were not present.
        // Leaving this block intentionally disabled.

         // Redirect authenticated users away from auth pages
         if (user && (request.nextUrl.pathname === '/signin' || 
                     request.nextUrl.pathname === '/signup' ||
                     request.nextUrl.pathname.startsWith('/signin/') ||
                     request.nextUrl.pathname.startsWith('/signup/'))) {
           console.log('🛡️ Middleware: Redirecting authenticated user from', request.nextUrl.pathname, 'to /patient/dashboard')
           console.log('🛡️ Middleware: Creating redirect URL:', new URL('/patient/dashboard', request.url).toString())
           // Redirect to patient dashboard as default (auth context will handle role-specific redirect)
           const redirectResponse = NextResponse.redirect(new URL('/patient/dashboard', request.url))
           console.log('🛡️ Middleware: Redirect response created:', redirectResponse.status)
           return redirectResponse
         } else if (!user && (request.nextUrl.pathname === '/signin' || 
                             request.nextUrl.pathname === '/signup' ||
                             request.nextUrl.pathname.startsWith('/signin/') ||
                             request.nextUrl.pathname.startsWith('/signup/'))) {
           console.log('🛡️ Middleware: Unauthenticated user accessing auth page:', request.nextUrl.pathname, '- allowing access')
         } else {
           console.log('🛡️ Middleware: No user found, not redirecting from', request.nextUrl.pathname)
         }

         // Redirect /dashboard to role-specific dashboard
         if (user && request.nextUrl.pathname === '/dashboard') {
           // Let the dashboard page handle the role detection and redirect
           return response
         }

  return response
}

export const config = {
  matcher: ['/patient/dashboard/:path*', '/doctor/dashboard/:path*', '/hospital/dashboard/:path*', '/admin/dashboard/:path*', '/surgery/dashboard/:path*', '/dashboard/:path*', '/doctor-dashboard/:path*', '/admin-dashboard/:path*', '/signin', '/signup', '/select-role']
}

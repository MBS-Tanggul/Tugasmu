import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const protectedRoutes = [
  '/dashboard', '/assignments', '/submissions',
  '/classes', '/subjects', '/users', '/students', '/exam'
];
const authRoutes = ['/login', '/register', '/forgot-password'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAuthPage = authRoutes.some(r => pathname.startsWith(r));
  const isProtected = protectedRoutes.some(r => pathname.startsWith(r));
  if (!isAuthPage && !isProtected) return NextResponse.next();

  const response = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet: { name: string; value: string }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (user && isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (!user && isProtected) {
    // skip student login check — mereka punya sistem auth sendiri
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return response;
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/assignments/:path*',
    '/submissions/:path*',
    '/classes/:path*',
    '/subjects/:path*',
    '/users/:path*',
    '/students/:path*',
    '/login',
    '/register',
    '/forgot-password',
  ],
};

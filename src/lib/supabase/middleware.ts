import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const publicRoutes = ["/login", "/signup", "/forgot-password", "/reset-password"];
  const pathname = request.nextUrl.pathname;

  // Not authenticated — redirect to login (unless on public route)
  if (!user && !publicRoutes.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Authenticated — redirect away from auth routes
  if (user && publicRoutes.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/scanner";
    return NextResponse.redirect(url);
  }

  // Redirect root to scanner
  if (user && pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/scanner";
    return NextResponse.redirect(url);
  }

  // Role-based route guards
  if (user && (pathname.startsWith("/admin") || pathname.startsWith("/manager"))) {
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const role = profile?.role ?? "user";

    // /admin requires super_admin
    if (pathname.startsWith("/admin") && role !== "super_admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/scanner";
      return NextResponse.redirect(url);
    }

    // /manager requires manager, admin, or super_admin
    if (
      pathname.startsWith("/manager") &&
      !["manager", "admin", "super_admin"].includes(role)
    ) {
      const url = request.nextUrl.clone();
      url.pathname = "/scanner";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

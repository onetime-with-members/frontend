import { routing } from './i18n/routing';
import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';

const productionSiteHost = 'www.onetime-with-members.com';
const productionSiteOrigin = `https://${productionSiteHost}`;
const handleI18nRouting = createMiddleware(routing);

export async function middleware(request: NextRequest) {
  const { origin, pathname, search } = request.nextUrl;
  const host = (
    request.headers.get('x-forwarded-host') ??
    request.headers.get('host') ??
    request.nextUrl.host
  ).toLowerCase();

  if (host === 'onetime-with-members.com') {
    const destination = new URL(productionSiteOrigin);
    destination.pathname = pathname;
    destination.search = search;

    return NextResponse.redirect(destination, 308);
  }

  const response = handleI18nRouting(request);

  response.headers.set(
    'x-origin',
    host === productionSiteHost ? productionSiteOrigin : origin,
  );
  response.headers.set('x-pathname', pathname);

  return response;
}

export const config = {
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
};

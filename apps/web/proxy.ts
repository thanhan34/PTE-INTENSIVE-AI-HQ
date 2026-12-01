import { clerkMiddleware } from "@clerk/nextjs/server";

import {NextResponse,type NextRequest,type NextFetchEvent} from 'next/server';
const protectedSession=clerkMiddleware();
export default function proxy(req:NextRequest,event:NextFetchEvent){if(process.env.HQ_DEV_AUTH!=='1'||!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith('pk_test_')||!process.env.CLERK_SECRET_KEY?.startsWith('sk_test_'))return NextResponse.next();return protectedSession(req,event)}

export const config = {
  matcher: [
    '/sign-in/:path*','/sign-up/:path*','/api/ceo/:path*','/employees','/office',
  ],
};

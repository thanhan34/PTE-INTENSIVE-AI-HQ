import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';import type {ReactNode} from 'react';
export const metadata={title:'PTE Intensive | AI Headquarters',description:'Trung tâm điều hành AI · PTE Intensive'};
export const dynamic='force-dynamic';
export default function Layout({children}:{children:ReactNode}){const enabled=process.env.HQ_DEV_AUTH==='1'&&process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith('pk_test_')&&process.env.CLERK_SECRET_KEY?.startsWith('sk_test_');return <html lang="vi"><body>{enabled?<ClerkProvider>{children}</ClerkProvider>:children}</body></html>}
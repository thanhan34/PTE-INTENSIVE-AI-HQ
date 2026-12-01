import { SignUp } from "@clerk/nextjs";
import {clerkDev} from '../../../lib/live/settings';
import { Suspense } from "react";

export default function SignUpPage() {
  if(!clerkDev())return <main><h1>Đăng nhập thử nghiệm chưa mở</h1><p>Kênh CEO đang khóa. Không có kết nối sản xuất.</p></main>;
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Suspense>
        <SignUp />
      </Suspense>
    </div>
  );
}

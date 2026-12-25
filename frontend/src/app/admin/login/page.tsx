import Image from "next/image";
import { redirect } from "next/navigation";

import { AdminLoginForm } from "@/features/admin/components/admin-login-form";
import { LockClock } from "@/features/admin/components/login/lock-clock";
import { getCurrentStaff } from "@/features/admin/lib/current-staff";

export const metadata = { title: "ورود مدیر" };

/** The panel's lock screen: on a phone the page itself is the locked phone, on larger screens a phone stands on the counter. */
export default async function AdminLoginPage() {
  if (await getCurrentStaff()) redirect("/admin");
  return (
    <main className="dark grid min-h-dvh place-items-center bg-surface text-fg sm:bg-surface-sunken sm:p-8">
      <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-surface sm:min-h-[44rem] sm:w-[25rem] sm:rounded-[3.25rem] sm:border-[0.6rem] sm:border-device-bezel sm:shadow-device sm:ring-2 sm:ring-device-edge">
        <span aria-hidden className="absolute top-3 left-1/2 hidden h-7 w-24 -translate-x-1/2 rounded-full bg-device-bezel sm:block" />
        <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pt-14 pb-6">
          <LockClock />
          <Image src="/brand/logo-mark-on-dark.png" alt="" width={56} height={56} priority />
        </div>
        <div className="px-6 pb-10">
          <h1 className="mb-5 text-center text-base font-bold">ورود به پنل مدیریت کاکافون</h1>
          <AdminLoginForm />
        </div>
      </div>
    </main>
  );
}

import { redirect } from "next/navigation";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!isAdminRole(user.role)) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold uppercase text-brand-ink">Access Denied</h1>
        <p className="text-sm text-brand-muted mt-2">
          You need an administrator account to access <code>/admin</code>.
        </p>
      </div>
    );
  }

  return <AdminDashboardClient adminName={user.name} />;
}

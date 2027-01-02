import { AdminSidebar } from "@/components/layout/AdminSidebar";

/** Sidebar and content area shared by every admin page. */
export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen bg-[#F4F8F7]">
      <AdminSidebar />
      <main className="min-w-0 flex-1 px-8 py-7">{children}</main>
    </div>
  );
}

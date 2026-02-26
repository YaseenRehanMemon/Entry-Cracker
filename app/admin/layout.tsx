import AdminSidebar from "@/components/layout/AdminSidebar";
import Topbar from "@/components/layout/Topbar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-primary">
      <AdminSidebar />
      <div className="lg:ml-60">
        <Topbar breadcrumb="Admin Panel" />
        <main className="px-4 lg:px-6 py-5 max-w-[1200px] mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}

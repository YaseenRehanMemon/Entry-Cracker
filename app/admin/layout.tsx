import AdminSidebar from "@/components/layout/AdminSidebar";
import Topbar from "@/components/layout/Topbar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-primary">
      <AdminSidebar />
      <div className="lg:ml-64">
        <Topbar breadcrumb="Admin Panel" />
        <main className="px-5 lg:px-8 py-6 max-w-[1120px] mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}

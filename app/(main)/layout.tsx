import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import BottomNav from "@/components/layout/BottomNav";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-primary">
      <Sidebar />
      <div className="lg:ml-60">
        <Topbar />
        <main className="px-4 lg:px-6 py-5 pb-20 lg:pb-6 max-w-[1200px] mx-auto animate-fade-in">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}

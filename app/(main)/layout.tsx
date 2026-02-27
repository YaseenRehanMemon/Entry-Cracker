import AppShell from "@/components/layout/AppShell";
import BottomNav from "@/components/layout/BottomNav";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-primary">
      <AppShell>
        <main className="px-5 lg:px-8 py-6 pb-20 lg:pb-6 max-w-[1080px] mx-auto animate-fade-in">
          {children}
        </main>
      </AppShell>
      <BottomNav />
    </div>
  );
}

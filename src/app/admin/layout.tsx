
import AdminSidebar from "@/features/admin/components/AdminSidebar";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <AdminSidebar />

      <div className="min-h-screen pl-64">
        <main className="p-6 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

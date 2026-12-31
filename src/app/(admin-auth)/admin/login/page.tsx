import LoginForm from "@/features/auth/components/LoginForm";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <LoginForm role="admin" />
    </main>
  );
}
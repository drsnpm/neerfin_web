
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ViewCustomerClient from "@/features/customers/pages/ViewCustomerClient";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

async function ViewCustomerContent({ params }: PageProps) {
  const { id } = await params;
  const userId = Number(id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    notFound();
  }

  return <ViewCustomerClient userId={userId} />;
}

export default function ViewCustomerPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-center text-gray-500">
          Loading customer details...
        </div>
      }
    >
      <ViewCustomerContent params={props.params} />
    </Suspense>
  );
}

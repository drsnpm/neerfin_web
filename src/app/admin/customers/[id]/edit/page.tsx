
import { Suspense } from "react";
import { notFound } from "next/navigation";
import EditCustomerClient from "@/features/customers/pages/EditCustomerClient";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

async function EditCustomerContent({ params }: PageProps) {
  const { id } = await params;
  const userId = Number(id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    notFound();
  }

  return <EditCustomerClient userId={userId} />;
}

export default function EditCustomerPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-center text-gray-500">
          Loading customer details...
        </div>
      }
    >
      <EditCustomerContent params={props.params} />
    </Suspense>
  );
}

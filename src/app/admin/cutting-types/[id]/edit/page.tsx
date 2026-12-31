
import { Suspense } from "react";
import EditCuttingTypeClient from "@/features/cutting-types/pages/EditCuttingTypeClient";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function EditCuttingTypePage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="p-6">Loading cutting type...</div>}>
      <EditCuttingTypePageContent params={params} />
    </Suspense>
  );
}

async function EditCuttingTypePageContent({ params }: PageProps) {
  const { id } = await params;

  return <EditCuttingTypeClient id={id} />;
}

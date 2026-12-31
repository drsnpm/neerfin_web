
import { Suspense } from "react";
import ViewCuttingTypeClient from "@/features/cutting-types/pages/ViewCuttingTypeClient";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function ViewCuttingTypePage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="p-6">Loading cutting type...</div>}>
      <ViewCuttingTypePageContent params={params} />
    </Suspense>
  );
}

async function ViewCuttingTypePageContent({ params }: PageProps) {
  const { id } = await params;

  return <ViewCuttingTypeClient id={id} />;
}

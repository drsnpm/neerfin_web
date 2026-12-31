
interface CuttingTypeStatusProps {
  isActive: boolean;
}

export default function CuttingTypeStatus({
  isActive,
}: CuttingTypeStatusProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
        isActive
          ? "bg-emerald-50 text-emerald-700"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      <span
        className={`mr-2 h-2 w-2 rounded-full ${
          isActive ? "bg-emerald-500" : "bg-gray-400"
        }`}
      />

      {isActive ? "Available" : "Unavailable"}
    </span>
  );
}

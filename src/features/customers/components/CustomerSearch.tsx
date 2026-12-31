
interface CustomerSearchProps {
  name: string;
  mobileNumber: string;
  active: string;
  onNameChange: (value: string) => void;
  onMobileNumberChange: (value: string) => void;
  onActiveChange: (value: string) => void;
  onSearch: () => void;
  onReset: () => void;
}

export default function CustomerSearch({
  name,
  mobileNumber,
  active,
  onNameChange,
  onMobileNumberChange,
  onActiveChange,
  onSearch,
  onReset,
}: CustomerSearchProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 bg-white p-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Search by name"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />

        <input
          type="text"
          value={mobileNumber}
          onChange={(e) => onMobileNumberChange(e.target.value)}
          placeholder="Search by mobile number"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />

        <select
          value={active}
          onChange={(e) => onActiveChange(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        >
          <option value="">All customers</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onSearch}
            className="flex-1 rounded-md bg-emerald-700 px-4 py-2 text-white"
          >
            Search
          </button>

          <button
            type="button"
            onClick={onReset}
            className="rounded-md border px-4 py-2 hover:bg-gray-50"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

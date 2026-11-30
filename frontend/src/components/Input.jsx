export default function Input({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      <input
        {...props}
        className="w-full rounded border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none"
      />
    </label>
  );
}

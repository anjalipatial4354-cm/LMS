export default function Table({ columns, rows, emptyText = "No records found" }) {
  if (rows.length === 0) {
    return <p className="rounded-xl bg-white p-6 text-center text-gray-500 shadow">{emptyText}</p>;
  }
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            {columns.map((c) => (
              <th key={c.header} className="px-4 py-3 font-semibold">{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => (
            <tr key={row._id} className="hover:bg-gray-50">
              {columns.map((c) => (
                <td key={c.header} className="px-4 py-3">{c.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

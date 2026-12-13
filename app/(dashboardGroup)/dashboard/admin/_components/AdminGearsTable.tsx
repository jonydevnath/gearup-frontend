import type { AdminGear } from "../_actions/adminActions";

export function AdminGearsTable({ gears }: { gears: AdminGear[] }) {
  if (gears.length === 0) {
    return (
      <p className="border-y border-white/10 py-8 text-sm text-white/60">
        No gear was found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto border-y border-white/10">
      <table className="w-full min-w-[800px] text-left text-sm">
        <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-white/50">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Gear</th>
            <th scope="col" className="px-4 py-3 font-medium">Provider ID</th>
            <th scope="col" className="px-4 py-3 font-medium">Rate / day</th>
            <th scope="col" className="px-4 py-3 font-medium">Stock</th>
            <th scope="col" className="px-4 py-3 font-medium">Availability</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {gears.map((gear) => (
            <tr key={gear.id} className="align-top">
              <td className="px-4 py-4">
                <p className="font-medium text-white">{gear.title}</p>
                <p className="mt-1 text-xs text-white/55">
                  {gear.brand} · Category {gear.categoryId}
                </p>
                <p className="mt-2 max-w-md text-xs text-white/55">
                  {gear.description}
                </p>
              </td>
              <td className="px-4 py-4 text-xs text-white/70">{gear.providerId}</td>
              <td className="whitespace-nowrap px-4 py-4 text-white/70">
                ${gear.dailyRate}
              </td>
              <td className="px-4 py-4 text-white/70">{gear.stockQuantity}</td>
              <td className="px-4 py-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                    gear.isAvailable
                      ? "bg-emerald-400/15 text-emerald-200 ring-emerald-300/30"
                      : "bg-slate-400/15 text-slate-200 ring-slate-300/30"
                  }`}
                >
                  {gear.isAvailable ? "Available" : "Unavailable"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

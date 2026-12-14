"use client";

import { useRouter } from "next/navigation";
import type { GearCategory } from "@/app/(dashboardGroup)/_action/categoryQuery";

export function GearCategoryFilter({
  categories,
  categoryId,
  searchTerm,
}: {
  categories: GearCategory[];
  categoryId: string;
  searchTerm: string;
}) {
  const router = useRouter();

  function handleChange(nextCategoryId: string) {
    const params = new URLSearchParams();
    if (searchTerm) params.set("searchTerm", searchTerm);
    if (nextCategoryId) params.set("categoryId", nextCategoryId);
    const query = params.toString();
    router.push(query ? `/gear?${query}` : "/gear");
  }

  return (
    <div className="mb-6 flex flex-col gap-2 sm:max-w-xs">
      <label
        htmlFor="gear-category"
        className="text-sm font-medium text-white/75"
      >
        Filter by category
      </label>
      <select
        id="gear-category"
        value={categoryId}
        onChange={(event) => handleChange(event.target.value)}
        className="h-10 rounded-md border border-white/15 bg-[#17181c] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
  );
}

"use client";

import type { FormEventHandler } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function GearSearchForm({
  searchTerm,
  categoryId,
}: {
  searchTerm: string;
  categoryId: string;
}) {
  const router = useRouter();

  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    const formData = new FormData(event.currentTarget);
    const value = formData.get("searchTerm");
    if (typeof value === "string" && value.trim()) return;

    event.preventDefault();
    router.replace(
      categoryId
        ? `/gear?categoryId=${encodeURIComponent(categoryId)}`
        : "/gear",
    );
  };

  return (
    <form
      action="/gear"
      method="get"
      onSubmit={handleSubmit}
      className="flex w-full gap-2 sm:w-80"
    >
      {categoryId && (
        <input type="hidden" name="categoryId" value={categoryId} />
      )}
      <Input
        type="search"
        name="searchTerm"
        aria-label="Search gear"
        placeholder="Search gear..."
        defaultValue={searchTerm}
        className="border-white/25 bg-white/4 text-white placeholder:text-white/45 focus-visible:border-white/25 focus-visible:ring-0"
      />
      <Button type="submit" aria-label="Search" title="Search">
        <Search aria-hidden="true" />
      </Button>
    </form>
  );
}

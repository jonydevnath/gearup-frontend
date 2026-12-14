"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GearCard } from "./GearCard";
import { getGearPageAction } from "../_action/gearListingAction";
import type { GearItem } from "../_action/gearAction";

export function GearBrowser({
  initialGears,
  initialPage,
  totalPages,
  searchTerm,
  categoryId,
}: {
  initialGears: GearItem[];
  initialPage: number;
  totalPages: number;
  searchTerm: string;
  categoryId: string;
}) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef(initialPage);
  const loadingRef = useRef(false);
  const [gears, setGears] = useState(initialGears);
  const [hasMore, setHasMore] = useState(initialPage < totalPages);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const loadNextPage = useCallback(async () => {
    if (loadingRef.current || pageRef.current >= totalPages) return;

    loadingRef.current = true;
    setIsLoading(true);
    setError("");

    try {
      const result = await getGearPageAction({
        page: pageRef.current + 1,
        searchTerm,
        categoryId,
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      pageRef.current = result.page;
      setGears((current) => {
        const existingIds = new Set(current.map((gear) => gear.id));
        return [
          ...current,
          ...result.data.filter((gear) => !existingIds.has(gear.id)),
        ];
      });
      setHasMore(result.page < result.totalPages);
    } catch {
      setError("Unable to load more gear. Please try again.");
    } finally {
      loadingRef.current = false;
      setIsLoading(false);
    }
  }, [categoryId, searchTerm, totalPages]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || error) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadNextPage();
      },
      { rootMargin: "300px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [error, hasMore, loadNextPage]);

  return (
    <div>
      {gears.length > 0 ? (
        <section
          aria-label="Available gear"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {gears.map((gear) => (
            <GearCard key={gear.id} gear={gear} />
          ))}
        </section>
      ) : !hasMore ? (
        <p className="text-sm text-muted-foreground">
          {categoryId
            ? "No gear is available in this category yet."
            : searchTerm
              ? `No gear matches "${searchTerm}".`
              : "No gear is available yet."}
        </p>
      ) : (
        <p className="text-sm text-white/60" role="status">
          Looking for gear in this category...
        </p>
      )}

      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="h-px"
      />
      {hasMore && (
        <div className="mt-8 flex justify-center">
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={() => void loadNextPage()}
            className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
          >
            {isLoading ? (
              <>
                <LoaderCircle aria-hidden="true" className="animate-spin" />
                Loading gear...
              </>
            ) : error ? (
              "Try loading again"
            ) : (
              "Load more gear"
            )}
          </Button>
        </div>
      )}
      {error && (
        <p className="mt-3 text-center text-sm text-red-300" role="alert">
          {error}
        </p>
      )}
      {isLoading && (
        <p className="sr-only" role="status" aria-live="polite">
          Loading more gear
        </p>
      )}
    </div>
  );
}

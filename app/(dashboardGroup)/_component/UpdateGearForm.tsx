"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { GearCategory } from "../_action/categoryQuery";
import { updateGearAction } from "../_action/gearAction";

type GearForUpdate = {
  id: string;
  title: string;
  description: string;
  brand: string;
  dailyRate: string;
  stockQuantity: number;
  isAvailable: boolean;
  category: { name: string };
};

const inputClassName =
  "border-white/25 bg-white/4 text-white placeholder:text-white/40 focus-visible:border-white/25 focus-visible:ring-0";

export function UpdateGearForm({
  gear,
  categories,
}: {
  gear: GearForUpdate;
  categories: GearCategory[];
}) {
  const updateAction = updateGearAction.bind(null, gear.id);
  const [state, action, pending] = useActionState(updateAction, false);
  const selectedCategoryId = categories.find(
    (category) => category.name === gear.category.name,
  )?.id;

  return (
    <form action={action} className="space-y-5">
      {state && (
        <p
          className={`text-sm ${state.success ? "text-emerald-300" : "text-red-300"}`}
          role={state.success ? "status" : "alert"}
        >
          {state.message}
        </p>
      )}

      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="title">
          Gear title
        </label>
        <Input
          id="title"
          name="title"
          defaultValue={gear.title}
          className={inputClassName}
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={gear.description}
          className={`min-h-28 w-full border px-2.5 py-2 text-sm outline-none ${inputClassName}`}
          required
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="categoryId">
            Category
          </label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={selectedCategoryId ?? ""}
            className={`h-9 w-full border px-2.5 text-sm outline-none ${inputClassName}`}
            required
            disabled={pending || categories.length === 0}
          >
            <option value="" disabled className="bg-[#17181c]">
              Select a category
            </option>
            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
                className="bg-[#17181c]"
              >
                {category.name}
              </option>
            ))}
          </select>
          {categories.length === 0 && (
            <p className="mt-2 text-sm text-amber-200" role="status">
              No categories are available. Add a category before updating gear.
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="brand">
            Brand
          </label>
          <Input
            id="brand"
            name="brand"
            defaultValue={gear.brand}
            className={inputClassName}
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="dailyRate">
            Daily rate
          </label>
          <Input
            id="dailyRate"
            name="dailyRate"
            type="number"
            min="0.01"
            step="0.01"
            defaultValue={gear.dailyRate}
            className={inputClassName}
            required
          />
        </div>

        <div>
          <label
            className="mb-2 block text-sm font-medium"
            htmlFor="stockQuantity"
          >
            Stock quantity
          </label>
          <Input
            id="stockQuantity"
            name="stockQuantity"
            type="number"
            min="0"
            step="1"
            defaultValue={gear.stockQuantity}
            className={inputClassName}
            required
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-white/75">
        <input
          type="checkbox"
          name="isAvailable"
          defaultChecked={gear.isAvailable}
          className="size-4 accent-teal-600"
        />
        Available for rental
      </label>

      <Button
        type="submit"
        disabled={pending || categories.length === 0}
        className="w-full border-0 bg-teal-700 text-sm hover:bg-teal-700/90"
      >
        {pending ? "Saving changes..." : "Save changes"}
      </Button>
    </form>
  );
}

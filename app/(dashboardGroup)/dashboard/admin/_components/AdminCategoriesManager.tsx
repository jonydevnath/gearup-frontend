"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  addAdminCategoryAction,
  deleteAdminCategoryAction,
  updateAdminCategoryAction,
  type AdminActionState,
  type AdminCategory,
} from "../_actions/adminActions";

const inputClassName =
  "border-white/25 bg-white/4 text-white placeholder:text-white/40 focus-visible:border-white/25 focus-visible:ring-0";

function AddCategoryForm() {
  const router = useRouter();
  const [state, action, pending] = useActionState<AdminActionState, FormData>(
    addAdminCategoryAction,
    false,
  );

  useEffect(() => {
    if (!state) return;
    if (state.success) {
      toast.success(state.message, { id: "admin-category-add" });
      router.refresh();
    } else {
      toast.error(state.message, { id: "admin-category-add" });
    }
  }, [router, state]);

  return (
    <form
      action={action}
      className="mb-8 grid gap-4 border-y border-white/10 py-5 sm:grid-cols-2"
    >
      <h3 className="text-lg font-semibold sm:col-span-2">Add category</h3>
      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="new-category-name">
          Name
        </label>
        <Input
          id="new-category-name"
          name="name"
          placeholder="Camping"
          className={inputClassName}
          required
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="new-category-slug">
          Slug
        </label>
        <Input
          id="new-category-slug"
          name="slug"
          placeholder="camping"
          className={inputClassName}
          required
        />
      </div>
      <div className="sm:col-span-2">
        <label
          className="mb-2 block text-sm font-medium"
          htmlFor="new-category-description"
        >
          Description
        </label>
        <textarea
          id="new-category-description"
          name="description"
          placeholder="Outdoor camping and hiking gear"
          className={`min-h-20 w-full border px-2.5 py-2 text-sm outline-none ${inputClassName}`}
          required
        />
      </div>
      <div className="sm:col-span-2">
        <Button
          type="submit"
          disabled={pending}
          className="bg-teal-700 hover:bg-teal-700/90"
        >
          {pending ? (
            <>
              <Spinner aria-label="Adding category" />
              Adding...
            </>
          ) : (
            "Add category"
          )}
        </Button>
      </div>
    </form>
  );
}

function CategoryRow({ category }: { category: AdminCategory }) {
  const router = useRouter();
  const [editState, editAction, editPending] = useActionState<
    AdminActionState,
    FormData
  >(updateAdminCategoryAction.bind(null, category.id), false);
  const [deleteState, deleteAction, deletePending] = useActionState<
    AdminActionState,
    FormData
  >(deleteAdminCategoryAction.bind(null, category.id), false);

  useEffect(() => {
    if (!editState) return;
    if (editState.success) {
      toast.success(editState.message, { id: `admin-category-edit-${category.id}` });
      router.refresh();
    } else {
      toast.error(editState.message, { id: `admin-category-edit-${category.id}` });
    }
  }, [category.id, editState, router]);

  useEffect(() => {
    if (!deleteState) return;
    if (deleteState.success) {
      toast.success(deleteState.message, {
        id: `admin-category-delete-${category.id}`,
      });
      router.refresh();
    } else {
      toast.error(deleteState.message, {
        id: `admin-category-delete-${category.id}`,
      });
    }
  }, [category.id, deleteState, router]);

  return (
    <li className="border-b border-white/10 py-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <form action={editAction} className="contents">
          <div>
            <label
              className="mb-2 block text-sm font-medium"
              htmlFor={`category-${category.id}-name`}
            >
              Name
            </label>
            <Input
              id={`category-${category.id}-name`}
              name="name"
              defaultValue={category.name}
              className={inputClassName}
              required
            />
          </div>
          <div>
            <label
              className="mb-2 block text-sm font-medium"
              htmlFor={`category-${category.id}-slug`}
            >
              Slug
            </label>
            <Input
              id={`category-${category.id}-slug`}
              name="slug"
              defaultValue={category.slug}
              className={inputClassName}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label
              className="mb-2 block text-sm font-medium"
              htmlFor={`category-${category.id}-description`}
            >
              Description
            </label>
            <textarea
              id={`category-${category.id}-description`}
              name="description"
              defaultValue={category.description}
              className={`min-h-20 w-full border px-2.5 py-2 text-sm outline-none ${inputClassName}`}
              required
            />
          </div>
          <Button type="submit" disabled={editPending}>
            {editPending ? (
              <>
                <Spinner aria-label="Saving category" />
                Saving...
              </>
            ) : (
              "Save changes"
            )}
          </Button>
        </form>
        <form
          action={deleteAction}
          onSubmit={(event) => {
            if (!window.confirm(`Delete "${category.name}"? This cannot be undone.`)) {
              event.preventDefault();
            }
          }}
          className="sm:col-span-2"
        >
          <Button
            type="submit"
            variant="destructive"
            disabled={deletePending}
          >
            {deletePending ? (
              <>
                <Spinner aria-label="Deleting category" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </Button>
        </form>
      </div>
    </li>
  );
}

export function AdminCategoriesManager({
  categories,
}: {
  categories: AdminCategory[];
}) {
  return (
    <>
      <AddCategoryForm />
      <section aria-labelledby="admin-category-list-title">
        <h3 id="admin-category-list-title" className="mb-3 text-lg font-semibold">
          Existing categories
        </h3>
        {categories.length === 0 ? (
          <p className="border-y border-white/10 py-8 text-sm text-white/60">
            No categories were found.
          </p>
        ) : (
          <ul className="border-t border-white/10">
            {categories.map((category) => (
              <CategoryRow key={category.id} category={category} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

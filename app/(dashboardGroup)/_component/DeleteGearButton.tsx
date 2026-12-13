"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { deleteGearAction } from "../_action/gearAction";

export function DeleteGearButton({
  gearId,
  gearTitle,
}: {
  gearId: string;
  gearTitle: string;
}) {
  const [state, action, pending] = useActionState(
    deleteGearAction.bind(null, gearId),
    false,
  );

  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(`Delete "${gearTitle}"? This cannot be undone.`)) {
          event.preventDefault();
        }
      }}
      className="flex flex-col items-end gap-1"
    >
      <Button
        type="submit"
        variant="destructive"
        disabled={pending}
        className="shrink-0"
      >
        {pending ? (
          <>
            <Spinner aria-label="Deleting gear" />
            Deleting...
          </>
        ) : (
          "Delete"
        )}
      </Button>
      {state && (
        <p
          className={`text-xs ${state.success ? "text-emerald-300" : "text-red-300"}`}
          role={state.success ? "status" : "alert"}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}

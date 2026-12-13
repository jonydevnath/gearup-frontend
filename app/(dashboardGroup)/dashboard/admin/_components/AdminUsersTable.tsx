"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  updateAdminUserStatusAction,
  type AdminActionState,
  type AdminUser,
  type AdminUserStatus,
} from "../_actions/adminActions";

function UserStatusAction({ user }: { user: AdminUser }) {
  const router = useRouter();
  const nextStatus: AdminUserStatus =
    user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
  const label = nextStatus === "SUSPENDED" ? "Suspend" : "Activate";
  const [state, action, pending] = useActionState<
    AdminActionState,
    FormData
  >(updateAdminUserStatusAction.bind(null, user.id, nextStatus), false);

  useEffect(() => {
    if (!state) return;
    if (state.success) {
      toast.success(state.message, { id: `admin-user-${user.id}` });
      router.refresh();
    } else {
      toast.error(state.message, { id: `admin-user-${user.id}` });
    }
  }, [router, state, user.id]);

  return (
    <div>
      <form action={action}>
        <Button
          type="submit"
          variant={nextStatus === "SUSPENDED" ? "destructive" : "default"}
          disabled={pending}
          className={nextStatus === "ACTIVE" ? "bg-teal-700 hover:bg-teal-700/90" : ""}
        >
          {pending ? (
            <>
              <Spinner aria-label={`${label} user in progress`} />
              Updating...
            </>
          ) : (
            label
          )}
        </Button>
      </form>
      {state && !state.success && (
        <p className="mt-2 max-w-48 text-xs text-red-300" role="alert">
          {state.message}
        </p>
      )}
    </div>
  );
}

export function AdminUsersTable({ users }: { users: AdminUser[] }) {
  if (users.length === 0) {
    return (
      <p className="border-y border-white/10 py-8 text-sm text-white/60">
        No users were found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto border-y border-white/10">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-white/50">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">User</th>
            <th scope="col" className="px-4 py-3 font-medium">Role</th>
            <th scope="col" className="px-4 py-3 font-medium">Status</th>
            <th scope="col" className="px-4 py-3 font-medium">Joined</th>
            <th scope="col" className="px-4 py-3 font-medium">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {users.map((user) => (
            <tr key={user.id} className="align-top">
              <td className="px-4 py-4">
                <p className="font-medium text-white">{user.fullName}</p>
                <a
                  href={`mailto:${user.email}`}
                  className="mt-1 block text-xs text-white/55 hover:text-white"
                >
                  {user.email}
                </a>
                <p className="mt-1 text-xs text-white/55">{user.phone}</p>
              </td>
              <td className="px-4 py-4 text-white/70">{user.role}</td>
              <td className="px-4 py-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                    user.status === "ACTIVE"
                      ? "bg-emerald-400/15 text-emerald-200 ring-emerald-300/30"
                      : "bg-red-400/15 text-red-200 ring-red-300/30"
                  }`}
                >
                  {user.status}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-white/70">
                {new Date(user.createdAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-4">
                <UserStatusAction user={user} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

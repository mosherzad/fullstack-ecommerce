import Link from "next/link";
import type { User, UserStatus } from "./users-data";

type UsersTableProps = {
  users: User[];
  onToggleStatus: (id: number) => void;
};

const statusConfig: Record<UserStatus, { label: string; className: string }> = {
  ACTIVE: {
    label: "نشط",
    className: "bg-emerald-100 text-emerald-800",
  },
  DISABLED: {
    label: "معطّل",
    className: "bg-red-100 text-red-800",
  },
};

export default function UsersTable({ users, onToggleStatus }: UsersTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-border bg-background">
      <table className="w-full border-collapse text-right">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            {[
              "العميل",
              "البريد الإلكتروني",
              "الجوال",
              "تاريخ التسجيل",
              "الحالة",
              "الإجراءات",
            ].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="whitespace-nowrap px-4 py-3 text-sm font-medium text-muted-foreground"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {users.length > 0 ? (
            users.map((user) => {
              const status = statusConfig[user.status];
              const isActive = user.status === "ACTIVE";

              return (
                <tr key={user.id} className="hover:bg-muted/30">
                  <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold">
                    {user.name}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm text-muted-foreground">
                    {user.email}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm tabular-nums">
                    {user.phone}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm text-muted-foreground tabular-nums">
                    {user.registeredAt}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/users-management/${user.id}`}
                        className="text-sm font-medium text-secondary hover:underline"
                      >
                        التفاصيل
                      </Link>

                      <button
                        type="button"
                        onClick={() => onToggleStatus(user.id)}
                        className={`text-sm font-medium hover:underline ${
                          isActive ? "text-destructive" : "text-emerald-700"
                        }`}
                      >
                        {isActive ? "تعطيل" : "تفعيل"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={6}
                className="px-4 py-10 text-center text-sm text-muted-foreground"
              >
                لا يوجد مستخدمون مطابقون للبحث.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

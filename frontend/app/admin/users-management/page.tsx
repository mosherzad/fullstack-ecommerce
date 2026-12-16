"use client";

import { useState } from "react";

import UsersPageHeader from "@/components/admin/users/users-page-header";
import UsersFilters from "@/components/admin/users/users-filter";
import UsersTable from "@/components/admin/users/users-table";

import {
  initialUsers,
  type User,
  type UserStatus,
} from "@/components/admin/users/users-data";

export default function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<UserStatus | "ALL">("ALL");

  const filteredUsers = users.filter((user) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(searchValue) ||
      user.email.toLowerCase().includes(searchValue) ||
      user.phone.includes(searchValue);

    const matchesStatus = status === "ALL" || user.status === status;

    return matchesSearch && matchesStatus;
  });

  function handleToggleStatus(id: number) {
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === id
          ? {
              ...user,
              status: user.status === "ACTIVE" ? "DISABLED" : "ACTIVE",
            }
          : user,
      ),
    );
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <UsersPageHeader totalUsers={users.length} />

      <main className="flex flex-col gap-6 p-6">
        <UsersFilters
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
        />

        <UsersTable users={filteredUsers} onToggleStatus={handleToggleStatus} />
      </main>
    </div>
  );
}

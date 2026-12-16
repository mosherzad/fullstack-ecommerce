type UsersPageHeaderProps = {
  totalUsers: number;
};

export default function UsersPageHeader({ totalUsers }: UsersPageHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-6 py-4">
      <h1 className="text-xl font-semibold text-primary">
        إدارة العملاء والمستخدمين
      </h1>

      <span className="text-sm text-muted-foreground tabular-nums">
        إجمالي العملاء: {totalUsers.toLocaleString("en-US")}
      </span>
    </header>
  );
}

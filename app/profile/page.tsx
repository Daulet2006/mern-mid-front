"use client";

import { User, Mail, Wallet, BarChart2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import { usePexStore, selectNetWorth } from "@/store";
import { StatCardSkeleton } from "@/components/Skeletons";

interface InfoRowProps {
  icon: React.ElementType;
  label: string;
  value: string;
}

function InfoRow({ icon: Icon, label, value }: InfoRowProps) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-border bg-card px-4 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex flex-1 items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="font-mono text-sm font-medium">{value}</span>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const user = usePexStore((s) => s.user);
  const portfolio = usePexStore((s) => s.portfolio);
  const netWorth = usePexStore(selectNetWorth);

  const isLoading = !user;

  return (
    <AppShell>
      <div className="flex flex-col gap-6 max-w-lg">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your account details and summary
          </p>
        </div>

        {/* Avatar / name */}
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-muted text-xl font-bold font-mono text-foreground">
            {user?.name?.charAt(0).toUpperCase() ?? "?"}
          </div>
          <div>
            {isLoading ? (
              <>
                <div className="h-5 w-32 animate-pulse rounded bg-muted" />
                <div className="mt-1 h-3.5 w-44 animate-pulse rounded bg-muted" />
              </>
            ) : (
              <>
                <p className="font-semibold">{user!.name}</p>
                <p className="text-sm text-muted-foreground">{user!.email}</p>
              </>
            )}
          </div>
        </div>

        {/* Info rows */}
        {isLoading ? (
          <div className="flex flex-col gap-3">
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <InfoRow icon={User} label="Name" value={user!.name} />
            <InfoRow icon={Mail} label="Email" value={user!.email} />
            <InfoRow
              icon={Wallet}
              label="Wallet"
              value={`$${user!.wallet.toFixed(2)}`}
            />
            <InfoRow
              icon={BarChart2}
              label="Net Worth"
              value={`$${netWorth.toFixed(2)}`}
            />
            <InfoRow
              icon={BarChart2}
              label="Open Positions"
              value={String(portfolio.length)}
            />
          </div>
        )}

        {/* User ID */}
        {user && (
          <p className="text-xs text-muted-foreground break-all">
            User ID: <span className="font-mono">{user.id}</span>
          </p>
        )}
      </div>
    </AppShell>
  );
}

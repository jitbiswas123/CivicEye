import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { type Complaint, type ComplaintStatus } from "../../types";
import { Card } from "../../components/ui/Card";
import { StatusBadge } from "../../components/StatusBadge";
import { BarChart3, Filter } from "lucide-react";

type Analytics = {
  statusCounts: Array<{ status: ComplaintStatus; count: number }>;
  dailyCounts: Array<{ _id: { y: number; m: number; d: number }; count: number }>;
  days: number;
};

export function AdminDashboardPage() {
  const [status, setStatus] = useState<string>("");

  const complaintsQ = useQuery({
    queryKey: ["admin-complaints", status],
    queryFn: async () =>
      (await api.get("/complaints", { params: status ? { status } : undefined })).data as { items: Complaint[] },
  });

  const analyticsQ = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: async () => (await api.get("/admin/analytics")).data as Analytics,
  });

  const total = useMemo(
    () => (analyticsQ.data?.statusCounts || []).reduce((acc, s) => acc + s.count, 0),
    [analyticsQ.data]
  );

  return (
    <div className="space-y-4">
      <div>
        <div className="text-2xl font-semibold text-slate-900">Admin dashboard</div>
        <div className="text-sm text-slate-600">Manage complaints, update statuses, and track trends.</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <BarChart3 className="h-4 w-4" /> Analytics
          </div>
          {analyticsQ.isLoading ? (
            <div className="mt-3 text-sm text-slate-600">Loading…</div>
          ) : analyticsQ.error ? (
            <div className="mt-3 text-sm text-slate-600">Couldn’t load analytics.</div>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="text-sm text-slate-600">
                Total complaints: <span className="font-semibold text-slate-900">{total}</span>
              </div>
              <div className="space-y-2">
                {(analyticsQ.data?.statusCounts || []).map((s) => (
                  <div key={s.status} className="flex items-center justify-between">
                    <StatusBadge status={s.status} />
                    <div className="text-sm font-semibold text-slate-900">{s.count}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                Trend window: last {analyticsQ.data?.days ?? 14} days (counts per day).
              </div>
            </div>
          )}
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm font-semibold text-slate-900">Complaints</div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <Filter className="h-4 w-4" />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-200"
              >
                <option value="">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </label>
          </div>

          <div className="mt-4 space-y-3">
            {complaintsQ.isLoading ? (
              <div className="text-sm text-slate-600">Loading…</div>
            ) : complaintsQ.error ? (
              <div className="text-sm text-slate-600">Couldn’t load complaints.</div>
            ) : (complaintsQ.data?.items || []).length === 0 ? (
              <div className="text-sm text-slate-600">No complaints match this filter.</div>
            ) : (
              (complaintsQ.data?.items || []).slice(0, 20).map((c) => (
                <Link key={c.id} to={`/app/complaints/${c.id}`}>
                  <div className="rounded-2xl border border-slate-200 p-4 transition hover:bg-slate-50">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {c.category.toUpperCase()}{" "}
                          <span className="text-slate-400">•</span>{" "}
                          <span className="font-medium text-slate-600">{new Date(c.createdAt).toLocaleString()}</span>
                        </div>
                        <div className="mt-1 line-clamp-2 text-sm text-slate-600">{c.description}</div>
                        <div className="mt-2 text-xs text-slate-500">{c.addressText || "Pinned location"}</div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <StatusBadge status={c.status} />
                        <div className="text-xs text-slate-500">{c.upvotes} upvotes</div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}


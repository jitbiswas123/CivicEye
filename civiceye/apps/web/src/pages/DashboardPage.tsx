import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { type Complaint } from "../types";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { StatusBadge } from "../components/StatusBadge";
import { ArrowRight, PlusCircle } from "lucide-react";

export function DashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["complaints"],
    queryFn: async () => (await api.get("/complaints")).data as { items: Complaint[] },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="text-2xl font-semibold text-slate-900">Your complaints</div>
          <div className="text-sm text-slate-600">Track status and updates in one place.</div>
        </div>
        <Link to="/app/submit">
          <Button>
            <PlusCircle className="h-4 w-4" /> Submit new
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <Card className="p-6">
          <div className="h-5 w-40 animate-pulse rounded bg-slate-100" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-slate-100" />
        </Card>
      ) : error ? (
        <Card className="p-6">
          <div className="text-sm font-semibold text-slate-900">Couldn’t load complaints</div>
          <div className="mt-1 text-sm text-slate-600">Make sure the backend API is running.</div>
          <div className="mt-4">
            <Button variant="ghost" onClick={() => refetch()}>
              Retry <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      ) : (data?.items?.length ?? 0) === 0 ? (
        <Card className="p-6">
          <div className="text-sm font-semibold text-slate-900">No complaints yet</div>
          <div className="mt-1 text-sm text-slate-600">Create your first report to get started.</div>
          <div className="mt-4">
            <Link to="/app/submit">
              <Button>Submit complaint</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-3">
          {data!.items.map((c) => (
            <Link key={c.id} to={`/app/complaints/${c.id}`}>
              <Card className="p-4 transition hover:shadow-soft">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {c.category.toUpperCase()} <span className="text-slate-400">•</span>{" "}
                      <span className="font-medium text-slate-600">{new Date(c.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="mt-1 line-clamp-2 text-sm text-slate-600">{c.description}</div>
                    <div className="mt-2 text-xs text-slate-500">{c.addressText || "Location pinned"}</div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <StatusBadge status={c.status} />
                    <div className="text-xs text-slate-500">{c.upvotes} upvotes</div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}


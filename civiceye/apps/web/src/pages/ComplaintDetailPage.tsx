import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { type Complaint, type ComplaintStatus } from "../types";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../state/toast";
import { useAuth } from "../state/auth";
import { ArrowLeft, ThumbsUp } from "lucide-react";

export function ComplaintDetailPage() {
  const { id } = useParams();
  const { push } = useToast();
  const { user } = useAuth();
  const [newStatus, setNewStatus] = useState<ComplaintStatus>("Pending");
  const [note, setNote] = useState("");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["complaint", id],
    queryFn: async () => (await api.get(`/complaints/${id}`)).data as { item: Complaint },
    enabled: Boolean(id),
  });

  const complaint = data?.item;

  const canAdmin = user?.role === "admin";

  const upvote = useMutation({
    mutationFn: async () => (await api.post(`/complaints/${id}/upvote`)).data as any,
    onSuccess: () => {
      push({ type: "success", title: "Upvoted", message: "Thanks for confirming this issue." });
      refetch();
    },
    onError: (e: any) => push({ type: "error", title: "Upvote failed", message: e?.response?.data?.error || e.message }),
  });

  const updateStatus = useMutation({
    mutationFn: async () =>
      (await api.patch(`/complaints/${id}/status`, { status: newStatus, note: note || undefined })).data as any,
    onSuccess: () => {
      push({ type: "success", title: "Status updated", message: "Notification created for the user." });
      setNote("");
      refetch();
    },
    onError: (e: any) =>
      push({ type: "error", title: "Update failed", message: e?.response?.data?.error || e.message }),
  });

  const coordsLabel = useMemo(() => {
    if (!complaint) return "";
    const [lng, lat] = complaint.location.coordinates;
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }, [complaint]);

  if (isLoading) {
    return <Card className="p-6">Loading…</Card>;
  }

  if (!complaint) {
    return (
      <Card className="p-6">
        <div className="text-sm font-semibold text-slate-900">Not found</div>
        <div className="mt-3">
          <Link to="/app/dashboard">
            <Button variant="ghost">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link to="/app/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        </Link>
        <StatusBadge status={complaint.status} />
      </div>

      <Card className="overflow-hidden">
        <div className="grid gap-0 md:grid-cols-2">
          <div className="bg-slate-100">
            <img src={complaint.imageUrl} alt="Complaint" className="h-full w-full object-cover" />
          </div>
          <div className="p-5">
            <div className="text-sm font-semibold text-slate-900">{complaint.category.toUpperCase()}</div>
            <div className="mt-2 text-sm text-slate-700">{complaint.description}</div>
            <div className="mt-3 text-xs text-slate-500">
              {complaint.addressText || "Pinned location"} • {coordsLabel}
            </div>

            <div className="mt-4 grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-xs font-semibold text-slate-700">AI validation</div>
              <div className="text-sm text-slate-700">
                Label: <span className="font-medium">{complaint.ai?.label || "unknown"}</span> • Confidence:{" "}
                <span className="font-medium">{Math.round((complaint.ai?.confidence || 0) * 100)}%</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-slate-600">{complaint.upvotes} upvotes</div>
              <Button variant="secondary" size="sm" loading={upvote.isPending} onClick={() => upvote.mutate()}>
                <ThumbsUp className="h-4 w-4" /> Upvote
              </Button>
            </div>

            {canAdmin ? (
              <div className="mt-5 rounded-2xl border border-slate-200 p-4">
                <div className="text-sm font-semibold text-slate-900">Admin actions</div>
                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr]">
                  <label className="block">
                    <div className="mb-1 text-sm font-medium text-slate-700">Update status</div>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as ComplaintStatus)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-200"
                    >
                      <option>Pending</option>
                      <option>Approved</option>
                      <option>Rejected</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                    </select>
                  </label>
                  <label className="block">
                    <div className="mb-1 text-sm font-medium text-slate-700">Note (optional)</div>
                    <input
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-200"
                      placeholder="e.g., assigned to ward team"
                    />
                  </label>
                </div>
                <div className="mt-3">
                  <Button loading={updateStatus.isPending} onClick={() => updateStatus.mutate()}>
                    Save update
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <div className="text-sm font-semibold text-slate-900">Status timeline</div>
        <div className="mt-3 space-y-3">
          {(complaint.timeline || []).slice().reverse().map((t, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <div className="mt-1 h-2.5 w-2.5 rounded-full bg-brand-600" />
              <div>
                <div className="text-sm font-medium text-slate-900">{t.status}</div>
                <div className="text-xs text-slate-500">{new Date(t.at).toLocaleString()}</div>
                {t.note ? <div className="mt-1 text-sm text-slate-600">{t.note}</div> : null}
              </div>
            </div>
          ))}
          {(complaint.timeline || []).length === 0 ? <div className="text-sm text-slate-600">No updates yet.</div> : null}
        </div>
      </Card>
    </div>
  );
}


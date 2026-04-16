import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import { MapPicker } from "../components/maps/MapPicker";
import { useToast } from "../state/toast";

type Category = "pothole" | "garbage" | "streetlight" | "drainage" | "other";

export function SubmitComplaintPage() {
  const nav = useNavigate();
  const { push } = useToast();

  const [category, setCategory] = useState<Category>("pothole");
  const [description, setDescription] = useState("");
  const [addressText, setAddressText] = useState("");
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const [dup, setDup] = useState<any | null>(null);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  const submit = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Please upload an image");
      if (!loc) throw new Error("Please select a location");
      const fd = new FormData();
      fd.append("image", file);
      fd.append("category", category);
      fd.append("description", description);
      fd.append("lat", String(loc.lat));
      fd.append("lng", String(loc.lng));
      if (addressText) fd.append("addressText", addressText);
      return (await api.post("/complaints", fd, { headers: { "Content-Type": "multipart/form-data" } })).data as any;
    },
    onSuccess: (d) => {
      push({ type: "success", title: "Submitted", message: "Complaint created and queued for verification." });
      nav(`/app/complaints/${d.item.id}`);
    },
    onError: (e: any) => {
      if (e?.response?.status === 409) {
        setDup(e.response.data.duplicate);
        return;
      }
      push({ type: "error", title: "Submit failed", message: e?.response?.data?.error || e.message });
    },
  });

  const upvoteDuplicate = useMutation({
    mutationFn: async () => (await api.post(`/complaints/${dup.id}/upvote`)).data as any,
    onSuccess: () => {
      push({ type: "success", title: "Upvoted", message: "You supported an existing complaint." });
      nav(`/app/complaints/${dup.id}`);
    },
    onError: (e: any) => push({ type: "error", title: "Upvote failed", message: e?.response?.data?.error || e.message }),
  });

  return (
    <div className="space-y-4">
      <div>
        <div className="text-2xl font-semibold text-slate-900">Submit a complaint</div>
        <div className="text-sm text-slate-600">Upload a clear image and pin the exact location.</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="grid gap-3">
            <label className="block">
              <div className="mb-1 text-sm font-medium text-slate-700">Category</div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-200"
              >
                <option value="pothole">Pothole</option>
                <option value="garbage">Garbage</option>
                <option value="streetlight">Streetlight</option>
                <option value="drainage">Drainage</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label className="block">
              <div className="mb-1 text-sm font-medium text-slate-700">Description</div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-28 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-200"
                placeholder="Describe the issue, severity, landmarks, and any helpful details…"
              />
              <div className="mt-1 text-xs text-slate-500">Minimum 10 characters.</div>
            </label>

            <Input
              label="Address / landmark (optional)"
              value={addressText}
              onChange={(e) => setAddressText(e.target.value)}
              placeholder="e.g., Near City Library, 2nd Street"
            />

            <label className="block">
              <div className="mb-1 text-sm font-medium text-slate-700">Upload image</div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-brand-700"
              />
            </label>

            {previewUrl ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <img src={previewUrl} alt="Preview" className="h-52 w-full object-cover" />
              </div>
            ) : null}

            <Button loading={submit.isPending} onClick={() => submit.mutate()}>
              Submit complaint
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <MapPicker value={loc} onChange={setLoc} />
          {loc ? (
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
              Selected: <span className="font-medium">{loc.lat.toFixed(5)}</span>,{" "}
              <span className="font-medium">{loc.lng.toFixed(5)}</span>
            </div>
          ) : null}
        </Card>
      </div>

      <Modal open={Boolean(dup)} title="Possible duplicate detected" onClose={() => setDup(null)}>
        <div className="text-sm text-slate-700">
          A similar complaint was reported nearby recently. You can upvote the existing complaint instead of creating a
          duplicate.
        </div>
        {dup ? (
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
            <div className="font-semibold text-slate-900">{String(dup.category).toUpperCase()}</div>
            <div className="mt-1 text-xs text-slate-500">
              Status: {dup.status} • Upvotes: {dup.upvotes} • {new Date(dup.createdAt).toLocaleString()}
            </div>
          </div>
        ) : null}
        <div className="mt-4 flex gap-2">
          <Button variant="ghost" className="w-full" onClick={() => setDup(null)}>
            Cancel
          </Button>
          <Button className="w-full" loading={upvoteDuplicate.isPending} onClick={() => upvoteDuplicate.mutate()}>
            Upvote existing
          </Button>
        </div>
      </Modal>
    </div>
  );
}


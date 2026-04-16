import { GoogleMap, MarkerF, useJsApiLoader } from "@react-google-maps/api";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Card } from "../components/ui/Card";
import { StatusBadge } from "../components/StatusBadge";
import { type ComplaintStatus } from "../types";

const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

type MapItem = {
  id: string;
  category: string;
  status: ComplaintStatus;
  upvotes: number;
  location: { type: "Point"; coordinates: [number, number] };
  addressText?: string;
  createdAt: string;
};

export function MapViewPage() {
  const nav = useNavigate();
  const { isLoaded } = useJsApiLoader({ id: "google-map-script", googleMapsApiKey: MAPS_KEY || "" });

  const { data, isLoading, error } = useQuery({
    queryKey: ["complaints-map"],
    queryFn: async () => (await api.get("/complaints/map")).data as { items: MapItem[] },
  });

  const center = useMemo(() => ({ lat: 20.5937, lng: 78.9629 }), []);

  if (!MAPS_KEY) {
    return (
      <Card className="p-6">
        <div className="text-sm font-semibold text-slate-900">Google Maps key missing</div>
        <div className="mt-1 text-sm text-slate-600">
          Set <code className="rounded bg-slate-100 px-1">VITE_GOOGLE_MAPS_API_KEY</code> in{" "}
          <code className="rounded bg-slate-100 px-1">apps/web/.env</code>.
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="text-2xl font-semibold text-slate-900">Map view</div>
        <div className="text-sm text-slate-600">Explore complaints by location.</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card className="overflow-hidden">
          <div className="h-[520px] w-full">
            {isLoaded ? (
              <GoogleMap
                mapContainerStyle={{ width: "100%", height: "100%" }}
                center={center}
                zoom={5}
                options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
              >
                {(data?.items || []).map((c) => {
                  const [lng, lat] = c.location.coordinates;
                  return (
                    <MarkerF
                      key={c.id}
                      position={{ lat, lng }}
                      onClick={() => nav(`/app/complaints/${c.id}`)}
                      title={`${c.category} • ${c.status}`}
                    />
                  );
                })}
              </GoogleMap>
            ) : (
              <div className="grid h-full place-items-center bg-slate-50 text-sm text-slate-600">Loading map…</div>
            )}
          </div>
        </Card>

        <div className="space-y-3">
          <Card className="p-4">
            <div className="text-sm font-semibold text-slate-900">Recent complaints</div>
            <div className="mt-1 text-sm text-slate-600">Click a marker or select a card to open details.</div>
          </Card>
          {isLoading ? (
            <Card className="p-4">Loading…</Card>
          ) : error ? (
            <Card className="p-4">Couldn’t load map data.</Card>
          ) : (
            (data?.items || []).slice(0, 8).map((c) => (
              <button
                key={c.id}
                className="w-full text-left"
                onClick={() => nav(`/app/complaints/${c.id}`)}
              >
                <Card className="p-4 transition hover:shadow-soft">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{c.category.toUpperCase()}</div>
                      <div className="mt-1 text-xs text-slate-500">{c.addressText || "Pinned location"}</div>
                      <div className="mt-1 text-xs text-slate-500">{new Date(c.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <StatusBadge status={c.status} />
                      <div className="text-xs text-slate-500">{c.upvotes} upvotes</div>
                    </div>
                  </div>
                </Card>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}


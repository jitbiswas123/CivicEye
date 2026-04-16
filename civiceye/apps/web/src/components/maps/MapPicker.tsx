import { GoogleMap, MarkerF, useJsApiLoader } from "@react-google-maps/api";
import { useMemo } from "react";
import { Button } from "../ui/Button";
import { MapPin } from "lucide-react";

const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

export function MapPicker({
  value,
  onChange,
}: {
  value: { lat: number; lng: number } | null;
  onChange: (v: { lat: number; lng: number }) => void;
}) {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: MAPS_KEY || "",
  });

  const center = useMemo(() => value || { lat: 20.5937, lng: 78.9629 }, [value]); // India-ish default

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-slate-700">Location</div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (!navigator.geolocation) return;
            navigator.geolocation.getCurrentPosition(
              (pos) => onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
              () => {}
            );
          }}
        >
          <MapPin className="h-4 w-4" /> Use my location
        </Button>
      </div>

      {!MAPS_KEY ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Google Maps key missing. Set <code className="rounded bg-white/60 px-1">VITE_GOOGLE_MAPS_API_KEY</code> in
          <code className="rounded bg-white/60 px-1">apps/web/.env</code>.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <div className="h-[320px] w-full">
            {isLoaded ? (
              <GoogleMap
                mapContainerStyle={{ width: "100%", height: "100%" }}
                center={center}
                zoom={value ? 15 : 5}
                onClick={(e) => {
                  const lat = e.latLng?.lat();
                  const lng = e.latLng?.lng();
                  if (typeof lat === "number" && typeof lng === "number") onChange({ lat, lng });
                }}
                options={{
                  streetViewControl: false,
                  mapTypeControl: false,
                  fullscreenControl: false,
                }}
              >
                {value ? <MarkerF position={value} /> : null}
              </GoogleMap>
            ) : (
              <div className="grid h-full place-items-center bg-slate-50 text-sm text-slate-600">Loading map…</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


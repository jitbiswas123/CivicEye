import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useAuth } from "../state/auth";

export function LandingPage() {
  const { token } = useAuth();
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      <header className="border-b border-slate-100 bg-white/70 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-mint-500 text-sm font-bold text-white">
              CE
            </div>
            <div className="text-sm font-semibold text-slate-900">CivicEye</div>
          </div>
          <div className="flex items-center gap-2">
            {token ? (
              <Link to="/app/dashboard">
                <Button variant="primary" size="sm">
                  Open App <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button variant="primary" size="sm">
                    Get started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container-page py-12">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
              <Sparkles className="h-4 w-4" />
              Smart AI-assisted civic issue reporting
            </div>
            <h1 className="mt-5 text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
              CivicEye – A Smart AI-Based System for Reporting and Managing Civic Issues
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Report potholes, garbage, broken streetlights, and drainage problems with photo + location. CivicEye helps
              verify complaints, avoid duplicates, and track progress end-to-end.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to={token ? "/app/submit" : "/signup"}>
                <Button size="lg" variant="primary">
                  Report an issue <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to={token ? "/app/map" : "/login"}>
                <Button size="lg" variant="ghost">
                  View map
                </Button>
              </Link>
            </div>
            <div className="mt-7 grid gap-2 text-sm text-slate-700">
              <FeatureLine icon={<CheckCircle2 className="h-4 w-4 text-mint-600" />}>
                AI-based image validation with confidence score
              </FeatureLine>
              <FeatureLine icon={<CheckCircle2 className="h-4 w-4 text-mint-600" />}>
                Duplicate detection using nearby location + recency
              </FeatureLine>
              <FeatureLine icon={<CheckCircle2 className="h-4 w-4 text-mint-600" />}>
                Admin workflow: approve, reject, in-progress, resolved
              </FeatureLine>
            </div>
          </motion.div>

          <div className="grid gap-4">
            <Card className="p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">Location-first reporting</div>
                  <div className="mt-1 text-sm text-slate-600">
                    Auto-detect your position or tap on the map to pinpoint the issue.
                  </div>
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-mint-50 text-mint-700">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">Verification & routing</div>
                  <div className="mt-1 text-sm text-slate-600">
                    Validate images, route to admins, and track a clear status timeline.
                  </div>
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="text-sm font-semibold text-slate-900">Built for scale</div>
              <div className="mt-1 text-sm text-slate-600">
                Modular full-stack architecture: React + Tailwind, Express + MongoDB, and a separate AI microservice.
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function FeatureLine({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <span>{children}</span>
    </div>
  );
}


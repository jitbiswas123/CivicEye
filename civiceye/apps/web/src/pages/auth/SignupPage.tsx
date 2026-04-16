import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useAuth } from "../../state/auth";
import { useToast } from "../../state/toast";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";

export function SignupPage() {
  const nav = useNavigate();
  const { setSession } = useAuth();
  const { push } = useToast();

  const [step, setStep] = useState<"form" | "otp">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState<string | undefined>(undefined);

  const requestOtp = useMutation({
    mutationFn: async () => (await api.post("/auth/signup/request-otp", { name, email, password })).data as any,
    onSuccess: (d) => {
      setDevOtp(d.devOtp);
      if (d.devOtp) setOtp(d.devOtp);
      setStep("otp");
      push({ type: "info", title: "OTP sent", message: "Signup OTP generated (simulated)." });
    },
    onError: (e: any) =>
      push({ type: "error", title: "Signup failed", message: e?.response?.data?.error || e.message }),
  });

  const verifyOtp = useMutation({
    mutationFn: async () => (await api.post("/auth/signup/verify-otp", { email, otp })).data as any,
    onSuccess: (d) => {
      setSession({ token: d.token, user: d.user });
      push({ type: "success", title: "Account created", message: "Welcome to CivicEye." });
      nav("/app/dashboard");
    },
    onError: (e: any) =>
      push({ type: "error", title: "OTP invalid", message: e?.response?.data?.error || e.message }),
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      <div className="container-page grid min-h-screen place-items-center py-10">
        <Card className="w-full max-w-md p-6">
          <div className="text-xl font-semibold text-slate-900">Create account</div>
          <div className="mt-1 text-sm text-slate-600">OTP-based signup (simulated).</div>

          {step === "form" ? (
            <div className="mt-5 space-y-3">
              <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
              <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
              <Button className="w-full" loading={requestOtp.isPending} onClick={() => requestOtp.mutate()}>
                Request OTP
              </Button>
              <div className="text-sm text-slate-600">
                Already have an account?{" "}
                <Link className="font-medium text-brand-700 hover:underline" to="/login">
                  Login
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              <Input
                label="One-time password (OTP)"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="6-digit code"
              />
              {devOtp ? <div className="text-xs text-slate-500">Dev OTP: {devOtp}</div> : null}
              <div className="flex gap-2">
                <Button variant="ghost" className="w-full" onClick={() => setStep("form")}>
                  Back
                </Button>
                <Button className="w-full" loading={verifyOtp.isPending} onClick={() => verifyOtp.mutate()}>
                  Verify & Create
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}


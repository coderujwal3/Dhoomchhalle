import { useState } from "react";
import { BadgeCheck, CircleAlert, MailCheck, ShieldCheck } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { verifyVerifierEmail } from "../services/auth.service";

const VerifyVerifierEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState("ready");
  const [message, setMessage] = useState("");

  const handleVerify = async () => {
    try {
      setStatus("loading");
      const response = await verifyVerifierEmail(token);
      setMessage(response.message);
      setStatus("success");
    } catch (error) {
      setMessage(
        error?.response?.data?.message ||
          "This verification link is invalid or expired. Please register again.",
      );
      setStatus("error");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950 px-4 py-16">
      <section className="w-full max-w-lg rounded-2xl border border-white/10 bg-white/10 p-8 text-center shadow-2xl backdrop-blur-xl sm:p-10">
        {status === "success" ? (
          <MailCheck size={42} className="mx-auto text-emerald-300" />
        ) : status === "error" ? (
          <CircleAlert size={42} className="mx-auto text-rose-300" />
        ) : (
          <ShieldCheck size={42} className="mx-auto text-orange-300" />
        )}

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-orange-300">
          Dhoomchhalle verifier application
        </p>
        <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
          {status === "success"
            ? "Email verified"
            : status === "error"
              ? "Verification unsuccessful"
              : "Confirm your email address"}
        </h1>
        <p className="mt-4 leading-7 text-slate-300">
          {message ||
            "Confirm that you own this email address. Your application will be sent to the admin team only after verification."}
        </p>

        {status === "ready" || status === "loading" ? (
          <button
            type="button"
            onClick={handleVerify}
            disabled={status === "loading"}
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-wait disabled:opacity-60"
          >
            <BadgeCheck size={18} />
            {status === "loading" ? "Verifying..." : "Verify email"}
          </button>
        ) : (
          <Link
            to="/"
            className="mt-7 inline-flex rounded-lg bg-orange-500 px-5 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
          >
            Back to home
          </Link>
        )}
      </section>
    </main>
  );
};

export default VerifyVerifierEmail;

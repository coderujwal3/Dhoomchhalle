import { useEffect, useState } from "react";
import { Check, Mail, Phone, RefreshCw, ShieldCheck, X } from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI } from "../services/api/adminAPI";

const VerifierApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;

    queueMicrotask(async () => {
      try {
        const response = await adminAPI.getPendingVerifierApplications();
        if (active) setApplications(response.data.data);
      } catch (error) {
        if (active) {
          toast.error(
            error?.response?.data?.message ||
              "Failed to fetch verifier applications",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const refreshApplications = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getPendingVerifierApplications();
      setApplications(response.data.data);
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to fetch verifier applications",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (userId, decision) => {
    try {
      setUpdatingId(userId);
      if (decision === "approve") {
        await adminAPI.approveVerifierApplication(userId);
        toast.success("Verifier application approved");
      } else {
        await adminAPI.rejectVerifierApplication(userId);
        toast.success("Verifier application dismissed");
      }
      setApplications((current) =>
        current.filter((application) => application._id !== userId),
      );
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          `Failed to ${decision} verifier application`,
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <main className="min-h-full bg-slate-900 p-6 text-white sm:p-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-orange-300">
            <ShieldCheck size={18} />
            Account access
          </div>
          <h1 className="text-3xl font-bold">Verifier applications</h1>
          <p className="mt-2 text-slate-400">
            Review applicants after they verify their email address.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshApplications}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </header>

      {loading ? (
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center text-slate-400">
          Loading applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center">
          <ShieldCheck size={32} className="mx-auto text-slate-500" />
          <h2 className="mt-3 text-lg font-semibold">No pending applications</h2>
          <p className="mt-1 text-sm text-slate-400">
            Verified verifier requests will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {applications.map((application) => (
            <article
              key={application._id}
              className="rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-lg shadow-black/10"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">{application.name}</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Applied{" "}
                    {new Date(application.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">
                  Pending review
                </span>
              </div>

              <div className="mt-5 space-y-3 text-sm text-slate-300">
                <p className="flex items-center gap-3">
                  <Mail size={16} className="text-slate-400" />
                  <a
                    href={`mailto:${application.email}`}
                    className="break-all hover:text-orange-300"
                  >
                    {application.email}
                  </a>
                  <span className="text-xs text-emerald-300">Verified</span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone size={16} className="text-slate-400" />
                  {application.phone}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-700 pt-5">
                <button
                  type="button"
                  disabled={updatingId === application._id}
                  onClick={() => handleDecision(application._id, "approve")}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold transition-colors hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Check size={16} />
                  Approve verifier
                </button>
                <button
                  type="button"
                  disabled={updatingId === application._id}
                  onClick={() => handleDecision(application._id, "reject")}
                  className="inline-flex items-center gap-2 rounded-lg border border-rose-400/40 px-4 py-2 text-sm font-semibold text-rose-200 transition-colors hover:bg-rose-500/10 disabled:opacity-50"
                >
                  <X size={16} />
                  Dismiss
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default VerifierApplications;

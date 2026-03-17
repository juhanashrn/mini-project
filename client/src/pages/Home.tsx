import { Layout } from "@/components/Layout";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, X, PhoneCall, AlertTriangle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useReports } from "@/hooks/use-reports";
import { useLocation } from "wouter";
import logoImage from "@assets/Group_29(1)_1773768102183.png";

export default function Home() {
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const { data: user } = useAuth();
  const { data: reports = [] } = useReports();
  const [, setLocation] = useLocation();

  const contactName = user?.emergencyContact || "Emergency Contact";
  const firstName = user?.name?.split(" ")[0] || "there";
  const recentReports = reports.slice().reverse().slice(0, 3);

  const handleReportClick = (reportId: number | undefined) => {
    if (reportId !== undefined) {
      setLocation(`/reports?selected=${reportId}`);
    } else {
      setLocation("/reports");
    }
  };

  return (
    <Layout>
      <div className="flex flex-col min-h-full px-4 sm:px-6 pt-6 pb-6 relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FEF5F5] border border-[#FAD9D9] overflow-hidden flex items-center justify-center shrink-0">
              <img src={logoImage} alt="avatar" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-xs text-gray-400 leading-none mb-0.5">Welcome back</p>
              <h1 className="text-base font-semibold text-gray-900">Hello, {firstName}!</h1>
            </div>
          </div>

          <button
            data-testid="button-sos-top"
            onClick={() => setSosModalOpen(true)}
            className="flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-600 px-3 py-1.5 rounded-full font-bold text-xs shadow-sm active:scale-95 transition-transform"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            SOS
          </button>
        </div>

        {/* Weekly Summary Card */}
        <div className="bg-[#FEF5F5] border border-[#FAD9D9] rounded-2xl p-4 mb-5 flex items-stretch gap-4 overflow-hidden">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-1.5 mb-1 flex-wrap">
              <span className="text-4xl font-black text-gray-900 leading-none">22</span>
              <div>
                <p className="text-xs font-semibold text-gray-700 leading-tight">Weeks</p>
                <p className="text-xs font-bold text-[#EB7575] leading-tight">6 Days</p>
              </div>
            </div>
            <p className="text-[11px] text-gray-500 leading-snug italic break-words">
              ✨ "You're growing a life. That's your superpower today."
            </p>
          </div>
          <div className="flex items-center justify-center w-16 shrink-0 opacity-60">
            <img src={logoImage} alt="" className="w-full h-full object-contain" />
          </div>
        </div>

        {/* Recent Reports */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-900">Recent Report</h2>
            <button
              onClick={() => setLocation("/reports")}
              className="text-xs text-[#EB7575] font-medium"
            >
              See all
            </button>
          </div>

          {recentReports.length === 0 ? (
            <div className="bg-[#FEF5F5] rounded-2xl border border-[#FAD9D9] p-6 text-center">
              <p className="text-sm text-gray-400">No reports yet. Add your first one in Reports.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {recentReports.map((report, i) => (
                <button
                  key={report.id || i}
                  data-testid={`card-report-home-${report.id || i}`}
                  onClick={() => handleReportClick(report.id)}
                  className="bg-white border border-[#FAD9D9] rounded-2xl p-4 flex items-center justify-between w-full text-left active:scale-[0.98] transition-transform shadow-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-800 truncate">{report.date}</p>
                    <p className="text-xs text-gray-400 mt-0.5 truncate">{report.time} · 22 Weeks 5 Days</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 ml-3 shrink-0">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      report.mothersHealth === "Good" 
                        ? "bg-[#D6DFC2]/40 text-gray-600" 
                        : "bg-red-50 text-red-500"
                    }`}>
                      {report.mothersHealth}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* SOS Modal */}
        <AnimatePresence>
          {sosModalOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setSosModalOpen(false)}
                className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 350, damping: 28 }}
                className="fixed inset-0 flex items-center justify-center z-50 px-8"
              >
                <div className="bg-white rounded-3xl p-8 w-full max-w-xs shadow-2xl flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
                    <Phone className="w-8 h-8 text-red-500" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">Emergency SOS</h3>
                  <p className="text-sm text-gray-500 mb-6">
                    Call <span className="font-semibold text-gray-800">{contactName}</span>?
                  </p>
                  <a
                    href={`tel:${contactName.replace(/\D/g, "")}`}
                    className="w-full text-white py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 shadow-md mb-3"
                    style={{ background: "linear-gradient(135deg, #EB7575, #F09090)" }}
                  >
                    <Phone className="w-5 h-5" /> Call Now
                  </a>
                  <button
                    onClick={() => setSosModalOpen(false)}
                    className="w-full py-3 rounded-2xl text-sm text-gray-500 bg-gray-50 font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

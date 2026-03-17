import { Layout } from "@/components/Layout";
import { useState, useEffect, useCallback } from "react";
import { useReports, useCreateReport } from "@/hooks/use-reports";
import type { Report } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Activity, Save, RefreshCw, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useLocation } from "wouter";

const DUMMY_CHART_DATA = [
  { day: "Mon", temp: 36.7, hr: 72 },
  { day: "Tue", temp: 37.1, hr: 75 },
  { day: "Wed", temp: 36.5, hr: 71 },
  { day: "Thu", temp: 36.9, hr: 74 },
  { day: "Fri", temp: 37.2, hr: 80 },
];

// ── Warning logic ──────────────────────────────────────────────────────────────
type WarnStatus = "normal" | "high" | "low";

function getTempStatus(val: number): WarnStatus {
  if (val > 37.5) return "high";
  if (val < 36.5) return "low";
  return "normal";
}
function getHRStatus(val: number): WarnStatus {
  if (val > 100) return "high";
  if (val < 60) return "low";
  return "normal";
}
function getMovementStatus(val: number): WarnStatus {
  return val === 0 ? "low" : "normal";
}

const STATUS_CARD: Record<WarnStatus, string> = {
  normal: "bg-pink-50 border-pink-100",
  high: "bg-red-50 border-red-200",
  low: "bg-blue-50 border-blue-200",
};
const STATUS_LABEL: Record<WarnStatus, string | null> = {
  normal: null,
  high: "Above Normal",
  low: "Below Normal",
};
const STATUS_COLOR: Record<WarnStatus, string> = {
  normal: "text-gray-900",
  high: "text-red-600",
  low: "text-blue-600",
};

// ── MetricCard ─────────────────────────────────────────────────────────────────
type MetricRow = {
  label: string;
  normal: string;
  tested: string;
  status: WarnStatus;
};

function MetricCard({ label, normal, tested, status }: MetricRow) {
  return (
    <div className={`border rounded-2xl p-3 sm:p-4 w-full overflow-hidden ${STATUS_CARD[status]}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 gap-2">
        <div className="sm:w-32 shrink-0 flex items-center gap-1.5">
          {status !== "normal" && <AlertTriangle className={`w-3.5 h-3.5 shrink-0 ${STATUS_COLOR[status]}`} />}
          <p className="font-bold text-gray-800 text-sm">{label}</p>
        </div>
        <div className="flex items-center justify-between sm:flex-1 gap-2 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] text-gray-400 mb-0.5">Normal Value</p>
            <p className="text-sm font-semibold text-gray-700 break-words">{normal}</p>
          </div>
          <div className="w-px h-8 bg-pink-200 shrink-0" />
          <div className="text-right min-w-0">
            <p className="text-[10px] text-gray-400 mb-0.5">Tested Value</p>
            <p className={`text-sm font-bold break-words ${STATUS_COLOR[status]}`}>{tested}</p>
            {STATUS_LABEL[status] && (
              <p className={`text-[10px] font-semibold mt-0.5 ${STATUS_COLOR[status]}`}>
                ⚠ {STATUS_LABEL[status]}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricsSection({ title, metrics }: { title: string; metrics: MetricRow[] }) {
  return (
    <div className="mb-4">
      <h4 className="text-xs font-medium text-gray-500 mb-2">{title}</h4>
      <div className="flex flex-col gap-2 w-full">
        {metrics.map((m, i) => <MetricCard key={i} {...m} />)}
      </div>
    </div>
  );
}

// ── Sensor data types ──────────────────────────────────────────────────────────
type SensorData = { temperature: number; heartRate: number; movement: number; timestamp: string };

function buildLiveMetrics(s: SensorData): MetricRow[] {
  return [
    {
      label: "Temperature",
      normal: "36.5–37.5°C",
      tested: `${s.temperature.toFixed(2)}°C`,
      status: getTempStatus(s.temperature),
    },
    {
      label: "Heart Rate",
      normal: "60–100 bpm",
      tested: `${s.heartRate} bpm`,
      status: getHRStatus(s.heartRate),
    },
    {
      label: "Fetal Movement",
      normal: "Active",
      tested: s.movement === 1 ? "Active" : "No Movement",
      status: getMovementStatus(s.movement),
    },
  ];
}

function buildPastMetrics(r: Report): MetricRow[] {
  const temp = r.temperature ? parseFloat(r.temperature) : 0;
  const hr = r.heartRate ? parseInt(r.heartRate) : 0;
  const mov = r.oxygenLevel === "1" ? 1 : 0; // stored movement flag in oxygenLevel field

  return [
    {
      label: "Temperature",
      normal: "36.5–37.5°C",
      tested: r.temperature ? `${r.temperature}°C` : "—",
      status: r.temperature ? getTempStatus(temp) : "normal",
    },
    {
      label: "Heart Rate",
      normal: "60–100 bpm",
      tested: r.heartRate ? `${r.heartRate} bpm` : "—",
      status: r.heartRate ? getHRStatus(hr) : "normal",
    },
    {
      label: "Fetal Movement",
      normal: "Active",
      tested: r.oxygenLevel === "1" ? "Active" : r.oxygenLevel === "0" ? "No Movement" : r.oxygenLevel || "—",
      status: getMovementStatus(mov),
    },
  ];
}

// ── Detail Panel ───────────────────────────────────────────────────────────────
function DetailPanel({
  title, date, time, motherMetrics, babyMetrics,
  onClose, isPending, onSave, isNew, isRefreshing, onRefresh,
}: {
  title: string; date: string; time: string;
  motherMetrics: MetricRow[]; babyMetrics: MetricRow[];
  onClose: () => void; isPending?: boolean;
  onSave?: () => void; isNew?: boolean;
  isRefreshing?: boolean; onRefresh?: () => void;
}) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, y: "100%" }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed bottom-16 left-0 right-0 bg-white rounded-t-3xl z-50 flex flex-col"
        style={{ maxWidth: "448px", margin: "0 auto", maxHeight: "calc(100vh - 80px)" }}
      >
        {/* Header */}
        <div className="flex justify-between items-start p-5 pb-3 shrink-0 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-bold text-gray-900">{title}</h3>
            <p className="text-xs text-gray-400 mt-0.5">{date} &nbsp; {time}</p>
            <p className="text-xs text-gray-500 mt-0.5">22 Week &amp; 5 Days</p>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-2">
            {isNew && onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                className="p-2 bg-[#FEF5F5] rounded-full text-[#EB7575]"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
              </button>
            )}
            <button onClick={onClose} className="p-2 bg-gray-50 rounded-full text-gray-500">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 px-5 pt-4 pb-2">
          <MetricsSection title="Mother's Health" metrics={motherMetrics} />
          <MetricsSection title="Baby's Health" metrics={babyMetrics} />
        </div>

        {/* Save (new record only) */}
        {isNew && onSave && (
          <div className="p-5 pt-3 shrink-0 border-t border-gray-100">
            <button
              data-testid="button-save-report"
              onClick={onSave}
              disabled={isPending}
              className="w-full bg-[#EB7575] text-white py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-[#D45E5E] transition-colors active:scale-[0.98]"
            >
              <Save className="w-4 h-4" />
              {isPending ? "Saving..." : "Save Record"}
            </button>
          </div>
        )}
      </motion.div>
    </>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function Reports() {
  const { data: reports = [], isLoading } = useReports();
  const createReport = useCreateReport();
  const [addOpen, setAddOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [location] = useLocation();

  // Sensor state
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  const fetchSensor = useCallback(async () => {
    setIsFetching(true);
    try {
      const res = await fetch("/api/sensor-data/latest");
      if (res.ok) setSensorData(await res.json());
    } finally {
      setIsFetching(false);
    }
  }, []);

  // Auto-open report from Home page navigation
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selectedId = params.get("selected");
    if (selectedId && reports.length > 0) {
      const found = reports.find((r) => r.id === Number(selectedId));
      if (found) {
        setSelectedReport(found);
        window.history.replaceState(null, "", window.location.pathname);
      }
    }
  }, [reports, location]);

  // Fetch sensor on panel open, then poll every 3s
  useEffect(() => {
    if (!addOpen) return;
    fetchSensor();
    const id = setInterval(fetchSensor, 3000);
    return () => clearInterval(id);
  }, [addOpen, fetchSensor]);

  const now = new Date();
  const newDate = now.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  const newTime = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const liveMetrics = sensorData ? buildLiveMetrics(sensorData) : [
    { label: "Temperature", normal: "36.5–37.5°C", tested: "—", status: "normal" as WarnStatus },
    { label: "Heart Rate", normal: "60–100 bpm", tested: "—", status: "normal" as WarnStatus },
    { label: "Fetal Movement", normal: "Active", tested: "—", status: "normal" as WarnStatus },
  ];

  const handleSave = () => {
    const sd = sensorData;
    createReport.mutate(
      {
        date: newDate,
        time: newTime,
        mothersHealth: sd ? (getTempStatus(sd.temperature) === "normal" && getHRStatus(sd.heartRate) === "normal" ? "Good" : "Abnormal") : "Good",
        babysHealth: sd ? (sd.movement === 1 ? "Active" : "Low Movement") : "Active",
        normalValue: "36.5–37.5°C / 60–100 bpm",
        testedValue: sd ? `${sd.temperature.toFixed(2)}°C / ${sd.heartRate} bpm` : "—",
        pressure: sd ? `${sd.heartRate}` : "—",
        heartRate: sd ? `${sd.heartRate}` : "—",
        temperature: sd ? `${sd.temperature.toFixed(2)}` : "—",
        oxygenLevel: sd ? `${sd.movement}` : "—",
      },
      { onSuccess: () => setAddOpen(false) }
    );
  };

  const displayedReports = reports.slice().reverse();

  return (
    <Layout>
      <div className="px-4 sm:px-6 pt-6 pb-6 flex flex-col min-h-full w-full overflow-x-hidden">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <button
            data-testid="button-add-report-top"
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-1.5 bg-[#EB7575] text-white px-4 py-2 rounded-full text-sm font-semibold shadow-sm hover:bg-[#D45E5E] active:scale-95 transition-transform"
          >
            <Plus className="w-4 h-4" />
            Add Record
          </button>
        </div>

        {/* Chart */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-5 overflow-hidden">
          <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#EB7575]" />
            Weekly Vitals Trend
          </h3>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={DUMMY_CHART_DATA}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9CA3AF" }} dy={8} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 15px rgba(0,0,0,0.05)" }}
                  labelStyle={{ color: "#6B7280", fontSize: "11px" }}
                />
                <Line type="monotone" dataKey="temp" stroke="#60A5FA" strokeWidth={3} dot={{ r: 4, fill: "#60A5FA", strokeWidth: 2, stroke: "#fff" }} name="Temp °C" />
                <Line type="monotone" dataKey="hr" stroke="#E5E7EB" strokeWidth={2} dot={false} name="HR bpm" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Records */}
        <div className="mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-3">Recent Records</h2>
          {isLoading ? (
            <div className="animate-pulse bg-gray-100 h-20 rounded-2xl" />
          ) : displayedReports.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              <p className="text-sm text-gray-400">No records yet. Add your first report.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {displayedReports.map((report, i) => {
                const metrics = buildPastMetrics(report);
                const hasWarning = metrics.some((m) => m.status !== "normal");
                return (
                  <button
                    key={report.id || i}
                    data-testid={`card-report-${report.id || i}`}
                    onClick={() => setSelectedReport(report)}
                    className={`border rounded-2xl p-4 text-left shadow-sm active:scale-[0.98] transition-transform w-full overflow-hidden ${hasWarning ? "bg-red-50 border-red-100" : "bg-white border-gray-100"}`}
                  >
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500 truncate">{report.date}</p>
                        <p className="text-sm font-semibold text-gray-800 mt-0.5">22 Week &amp; 5 Days</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {hasWarning && <AlertTriangle className="w-3.5 h-3.5 text-red-500" />}
                        <span className="text-xs text-gray-400">{report.time}</span>
                      </div>
                    </div>
                    <div className="h-px bg-gray-100 mb-2" />
                    <div className="flex flex-wrap gap-2">
                      <span className="text-[10px] bg-[#D6DFC2]/30 text-gray-600 border border-[#D6DFC2] px-2 py-0.5 rounded-full whitespace-nowrap">
                        Temp: {report.temperature ? `${report.temperature}°C` : "—"}
                      </span>
                      <span className="text-[10px] bg-pink-50 text-pink-600 border border-pink-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                        HR: {report.heartRate ? `${report.heartRate} bpm` : "—"}
                      </span>
                      <span className="text-[10px] bg-gray-50 text-gray-500 border border-gray-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                        Movement: {report.oxygenLevel === "1" ? "Active" : report.oxygenLevel === "0" ? "None" : "—"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* New Record Panel */}
        <AnimatePresence>
          {addOpen && (
            <DetailPanel
              title="New Record"
              date={newDate}
              time={newTime}
              motherMetrics={liveMetrics.slice(0, 2)}
              babyMetrics={liveMetrics.slice(2)}
              onClose={() => setAddOpen(false)}
              onSave={handleSave}
              isPending={createReport.isPending}
              isNew
              isRefreshing={isFetching}
              onRefresh={fetchSensor}
            />
          )}
        </AnimatePresence>

        {/* Past Report Detail Panel */}
        <AnimatePresence>
          {selectedReport && (
            <DetailPanel
              title="Report Details"
              date={selectedReport.date}
              time={selectedReport.time}
              motherMetrics={buildPastMetrics(selectedReport).slice(0, 2)}
              babyMetrics={buildPastMetrics(selectedReport).slice(2)}
              onClose={() => setSelectedReport(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

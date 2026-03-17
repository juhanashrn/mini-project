import { Layout } from "@/components/Layout";
import { useState } from "react";
import { useJournals, useCreateJournal } from "@/hooks/use-journals";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Calendar, X } from "lucide-react";
import type { Journal } from "@shared/schema";

const SEVERITY_STYLES: Record<string, string> = {
  Severe: "bg-red-50 text-red-700",
  Moderate: "bg-orange-50 text-orange-700",
  Mild: "bg-[#D6DFC2]/40 text-gray-700",
  None: "bg-gray-50 text-gray-600",
};

function JournalModal({ entry, onClose }: { entry: Journal; onClose: () => void }) {
  const severityClass = SEVERITY_STYLES[entry.severity] || SEVERITY_STYLES.None;

  const dateStr = entry.date
    ? new Date(entry.date).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Today";

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed inset-x-4 top-1/2 -translate-y-1/2 bg-white rounded-3xl p-6 z-50 shadow-2xl max-h-[80vh] flex flex-col"
        style={{ maxWidth: "400px", margin: "0 auto" }}
      >
        <div className="flex justify-between mb-4">
          <span className={`text-xs px-2 py-1 rounded ${severityClass}`}>
            {entry.severity}
          </span>
          <button onClick={onClose}>
            <X />
          </button>
        </div>

        <p className="font-semibold">{entry.symptoms}</p>
        <p className="text-sm text-gray-500 mt-2">{entry.notes}</p>
        <p className="text-xs text-gray-400 mt-2">{dateStr}</p>
      </motion.div>
    </>
  );
}

export default function Journal() {
  const { data: journals = [], isLoading } = useJournals();
  const createJournal = useCreateJournal();
  const queryClient = useQueryClient(); // 🔥 IMPORTANT

  const [symptoms, setSymptoms] = useState("");
  const [severity, setSeverity] = useState("Mild");
  const [notes, setNotes] = useState("");
  const [selectedEntry, setSelectedEntry] = useState<Journal | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms) return;

    createJournal.mutate(
      { symptoms, severity, notes },
      {
        onSuccess: () => {
          setSymptoms("");
          setNotes("");
          setSeverity("Mild");

        },
      }
    );
  };

  return (
    <Layout>
      <div className="p-6">
        <h1 className="text-xl font-bold mb-4">Daily Journal</h1>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="How are you feeling?"
            className="w-full border p-2 rounded"
          />

          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="w-full border p-2 rounded"
          >
            <option>None</option>
            <option>Mild</option>
            <option>Moderate</option>
            <option>Severe</option>
          </select>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes..."
            className="w-full border p-2 rounded"
          />

          <button
            type="submit"
            disabled={createJournal.isPending}
            className="w-full bg-black text-white p-2 rounded"
          >
            {createJournal.isPending ? "Saving..." : "Save Entry"}
          </button>
        </form>

        <h2 className="mt-6 font-semibold">Past Entries</h2>

        {isLoading ? (
          <Loader2 className="animate-spin" />
        ) : journals.length === 0 ? (
          <p>No entries</p>
        ) : (
          journals.map((entry) => (
            <div
              key={entry.id}
              onClick={() => setSelectedEntry(entry)}
              className="border p-3 rounded mt-2 cursor-pointer"
            >
              <p>{entry.symptoms}</p>
              <p className="text-sm text-gray-500">{entry.notes}</p>
            </div>
          ))
        )}

        <AnimatePresence>
          {selectedEntry && (
            <JournalModal
              entry={selectedEntry}
              onClose={() => setSelectedEntry(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
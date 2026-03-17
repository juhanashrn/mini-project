import { HelpCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export function FloatingHelp() {
  const { toast } = useToast();

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => toast({ title: "24/7 Help Support", description: "Connecting you to an agent... (Demo only)" })}
      className="fixed bottom-20 right-4 w-12 h-12 bg-white text-gray-700 border border-gray-200 shadow-lg rounded-full flex items-center justify-center z-40"
      aria-label="Help"
    >
      <HelpCircle className="w-6 h-6" />
    </motion.button>
  );
}

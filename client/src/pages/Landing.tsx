import { Layout } from "@/components/Layout";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import logoImage from "@assets/Group_29(1)_1773768102183.png";

export default function Landing() {
  const [, setLocation] = useLocation();

  return (
    <Layout hideNav>
      <div className="flex flex-col items-center justify-center min-h-screen px-6 bg-white">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-28 h-28 rounded-full bg-[#FEF5F5] border-2 border-[#FAD9D9] flex items-center justify-center mb-4 shadow-sm overflow-hidden"
        >
          <img
            src={logoImage}
            alt="PREGOO Logo"
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Brand name */}
        <motion.p
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="text-2xl font-black tracking-widest text-[#EB7575] mb-8"
        >
          PREGOO
        </motion.p>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="text-3xl font-semibold text-center text-gray-900 mb-4"
        >
          Your Journey,<br />Supported.
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.36 }}
          className="text-center text-gray-500 mb-12 max-w-xs leading-relaxed"
        >
          Track health metrics, keep a daily journal, and stay connected with peace of mind.
        </motion.p>

        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.44 }}
          onClick={() => setLocation("/auth")}
          data-testid="button-get-started"
          className="w-full text-white py-4 rounded-2xl font-medium text-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-lg shadow-[#EB7575]/25"
          style={{ background: "linear-gradient(135deg, #EB7575 0%, #F09090 100%)" }}
        >
          Get Started
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>
    </Layout>
  );
}

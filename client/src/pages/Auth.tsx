import { Layout } from "@/components/Layout";
import { useState } from "react";
import { useLocation } from "wouter";
import { useLogin, useSignup } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, X, CheckCircle } from "lucide-react";
import logoImage from "@assets/Group_29(1)_1773768102183.png";

function WelcomePopup({ name, onDone }: { name: string; onDone: () => void }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/30 z-50 backdrop-blur-sm"
        onClick={onDone}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.85 }}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
        className="fixed inset-0 flex items-center justify-center z-50 px-8"
      >
        <div className="bg-white rounded-3xl p-8 shadow-2xl w-full max-w-xs flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-[#FEF5F5] border border-[#FAD9D9] flex items-center justify-center mb-4 overflow-hidden">
            <img src={logoImage} alt="PREGOO" className="w-full h-full object-cover" />
          </div>
          <p className="text-xs font-black tracking-widest text-[#EB7575] mb-1">PREGOO</p>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome back!</h2>
          <p className="text-gray-500 text-sm mb-6">Good to see you, <span className="font-semibold text-gray-800">{name}</span>.</p>
          <button
            onClick={onDone}
            className="w-full text-white py-3 rounded-2xl font-semibold transition-all active:scale-95"
            style={{ background: "linear-gradient(135deg, #EB7575 0%, #F09090 100%)" }}
          >
            Continue
          </button>
        </div>
      </motion.div>
    </>
  );
}

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [welcomeName, setWelcomeName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [, setLocation] = useLocation();
  const login = useLogin();
  const signup = useSignup();
  const isPending = login.isPending || signup.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isLogin) {
      login.mutate({ email, password }, {
        onSuccess: (user) => setWelcomeName(user.name?.split(" ")[0] || "there"),
        onError: (err) => setError(err.message),
      });
    } else {
      if (!name) { setError("Name is required"); return; }
      signup.mutate({ name, email, password }, {
        onSuccess: (user) => setWelcomeName(user.name?.split(" ")[0] || "there"),
        onError: (err) => setError(err.message),
      });
    }
  };

  const inputClass = "w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EB7575]/15 focus:border-[#EB7575]/50 text-gray-900 transition-all";

  return (
    <Layout hideNav>
      <div className="flex flex-col min-h-screen bg-white">
        {/* Top bar — PREGOO brand */}
        <div className="px-6 pt-10 pb-4 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[#FEF5F5] border border-[#FAD9D9] overflow-hidden flex items-center justify-center shadow-sm">
            <img src={logoImage} alt="PREGOO" className="w-full h-full object-cover" />
          </div>
          <span className="text-xl font-black tracking-widest text-[#EB7575]">PREGOO</span>
        </div>

        {/* Form */}
        <div className="flex-1 flex flex-col px-6 pt-4">
          <h2 className="text-3xl font-semibold mb-1.5 text-gray-900">
            {isLogin ? "Welcome back" : "Create account"}
          </h2>
          <p className="text-sm text-gray-400 mb-8">
            {isLogin ? "Log in to continue your journey." : "Sign up to start tracking your health."}
          </p>

          {/* Toggle */}
          <div className="flex p-1 bg-gray-100 rounded-xl mb-8">
            <button
              type="button"
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${isLogin ? "bg-white shadow-sm text-gray-900" : "text-gray-500"}`}
              onClick={() => { setIsLogin(true); setError(null); }}
            >
              Log In
            </button>
            <button
              type="button"
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${!isLogin ? "bg-white shadow-sm text-gray-900" : "text-gray-500"}`}
              onClick={() => { setIsLogin(false); setError(null); }}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <AnimatePresence mode="popLayout">
              {!isLogin && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700 ml-1">Full Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                      data-testid="input-auth-name" className={inputClass} placeholder="Jane Doe" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700 ml-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                required data-testid="input-auth-email" className={inputClass} placeholder="hello@example.com" />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700 ml-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                required data-testid="input-auth-password" className={inputClass} placeholder="••••••••" />
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                <X className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              data-testid="button-auth-submit"
              className="w-full text-white py-4 rounded-xl font-medium text-lg mt-4 active:scale-[0.98] transition-all flex items-center justify-center shadow-md shadow-[#EB7575]/20"
              style={{ background: "linear-gradient(135deg, #EB7575 0%, #F09090 100%)" }}
            >
              {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? "Log In" : "Sign Up")}
            </button>
          </form>
        </div>
      </div>

      <AnimatePresence>
        {welcomeName && (
          <WelcomePopup name={welcomeName} onDone={() => { setWelcomeName(null); setLocation("/home"); }} />
        )}
      </AnimatePresence>
    </Layout>
  );
}

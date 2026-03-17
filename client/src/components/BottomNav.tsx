import { useLocation } from "wouter";
import { Home, FileText, HeartPulse, MessageCircle, User } from "lucide-react";
import { motion } from "framer-motion";
import { clsx } from "clsx";

export function BottomNav() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { icon: Home, path: "/home", label: "Home" },
    { icon: FileText, path: "/reports", label: "Reports" },
    { icon: HeartPulse, path: "/journal", label: "Journal" },
    { icon: MessageCircle, path: "/chatbot", label: "AI" },
    { icon: User, path: "/profile", label: "Profile" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 mx-auto bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-50 rounded-t-2xl" style={{ maxWidth: "448px" }}>
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className="relative flex flex-col items-center justify-center w-16 h-full space-y-1 focus:outline-none tap-highlight-transparent"
            >
              <motion.div
                animate={{
                  scale: isActive ? 1.15 : 1,
                  y: isActive ? -2 : 0,
                }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                <Icon 
                  strokeWidth={isActive ? 2.5 : 2} 
                  className={clsx(
                    "w-6 h-6 transition-colors duration-200", 
                    isActive ? "text-primary" : "text-gray-400"
                  )} 
                />
              </motion.div>
              
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-indicator"
                  className="absolute bottom-1 w-1 h-1 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

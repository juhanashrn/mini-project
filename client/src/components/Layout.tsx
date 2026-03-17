import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { FloatingHelp } from "./FloatingHelp";
import { MobileContainer } from "./MobileContainer";
import { motion } from "framer-motion";

export function Layout({ children, hideNav = false }: { children: ReactNode, hideNav?: boolean }) {
  return (
    <MobileContainer>
      <motion.main 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
        className={`flex-1 overflow-y-auto no-scrollbar ${hideNav ? '' : 'pb-24'}`}
      >
        {children}
      </motion.main>
      {!hideNav && (
        <>
          <FloatingHelp />
          <BottomNav />
        </>
      )}
    </MobileContainer>
  );
}

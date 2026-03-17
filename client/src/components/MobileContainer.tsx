import { ReactNode } from "react";

export function MobileContainer({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-100 flex justify-center w-full">
      <div
        className="w-full bg-white min-h-screen shadow-2xl relative flex flex-col"
        style={{ maxWidth: "448px", overflowX: "hidden" }}
      >
        {children}
      </div>
    </div>
  );
}

import { createContext, useContext } from "react";

export type TourFlowContextType = {
  next: (isLast: boolean) => void;
  back: (isFirst: boolean) => void;
  skip: () => void;
  replay: () => void;
  markReady: (section: "home" | "budgets" | "add" | "insights" | "profile") => void;
};

export const TourFlowContext =
  createContext<TourFlowContextType | null>(null);

export function useTourFlow() {
  const context = useContext(TourFlowContext);

  if (!context) {
    throw new Error("useTourFlow must be used inside AppTourProvider");
  }

  return context;
}
"use client";

import { useEffect } from "react";
import { useUIStore } from "../store/uiStore";

export default function UIStateBridge() {
  const theme = useUIStore((state) => state.theme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.setAttribute("data-theme", theme);
  }, [theme]);

  return null;
}

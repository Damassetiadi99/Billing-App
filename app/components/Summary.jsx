"use client";

import { useEffect, useState } from "react";
import { getSummary } from "../services/api";

export default function Summary() {
  const [summary, setSummary] = useState({});

  useEffect(() => {
    getSummary().then(res => setSummary(res.data));
  }, []);

  return (
    <div>
      <h2>Summary</h2>
      <p>Total: {summary.total}</p>
      <p>Paid: {summary.paid}</p>
      <p>Unpaid: {summary.unpaid}</p>
    </div>
  );
}
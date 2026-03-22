"use client";

import { useEffect, useState } from "react";
import { getReportStats } from "../mock/api";
import { formatRupiah } from "../utils/format";

export default function ReportsOverview() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    getReportStats().then(setReport);
  }, []);

  if (!report) {
    return (
      <div className="card" style={{ marginTop: 20 }}>
        Loading reports...
      </div>
    );
  }

  return (
    <div style={{ marginTop: 20 }}>
      <div className="reportGrid">
        <div className="card">
          <h4>Total Invoices</h4>
          <h2 className="reportValue">{report.invoices}</h2>
        </div>

        <div className="card">
          <h4>Active Customers</h4>
          <h2 className="reportValue">{report.customers}</h2>
        </div>

        <div className="card">
          <h4>Overdue Invoices</h4>
          <h2 className="reportValue">{report.statusCount.overdue}</h2>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h3>Upcoming Payment Due</h3>

        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Due Date</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {report.upcomingDues.map((invoice) => (
                <tr key={invoice.id}>
                  <td>{invoice.id}</td>
                  <td>{invoice.customer?.name}</td>
                  <td>{invoice.due_date}</td>
                  <td>{formatRupiah(invoice.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

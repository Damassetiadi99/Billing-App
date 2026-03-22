"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip
} from "recharts";
import { getDashboardSummary, getLatestInvoices } from "../mock/api";
import { formatRupiah } from "../utils/format";

const REFRESH_INTERVAL = 60_000;
const STATUS_COLORS = {
  paid: "#16a34a",
  unpaid: "#dc2626",
  overdue: "#f59e0b"
};
const STATUS_LABELS = {
  paid: "Paid",
  unpaid: "Unpaid",
  overdue: "Overdue"
};

function DashboardSkeleton() {
  return (
    <>
      <div className="dashboardGrid">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="card metricCard" key={index}>
            <div className="skeleton skeletonTitle" />
            <div className="skeleton skeletonValue" />
          </div>
        ))}
      </div>

      <div className="chartCard card" style={{ marginTop: 20 }}>
        <div className="skeleton skeletonChart" />
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="skeleton skeletonTitle" style={{ width: 220 }} />
        <div className="skeleton skeletonRow" />
        <div className="skeleton skeletonRow" />
        <div className="skeleton skeletonRow" />
      </div>
    </>
  );
}

function DashboardContent() {
  const summaryQuery = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: getDashboardSummary,
    refetchInterval: REFRESH_INTERVAL
  });

  const latestQuery = useQuery({
    queryKey: ["dashboard-latest-invoices"],
    queryFn: () => getLatestInvoices(5),
    refetchInterval: REFRESH_INTERVAL
  });

  if (summaryQuery.isLoading || latestQuery.isLoading) {
    return <DashboardSkeleton />;
  }

  if (summaryQuery.isError) {
    return (
      <div className="card errorCard" style={{ marginTop: 20 }}>
        <h3>Gagal memuat ringkasan dashboard</h3>
        <p>
          {summaryQuery.error instanceof Error
            ? summaryQuery.error.message
            : "Terjadi kendala saat mengambil data summary. Silakan coba beberapa saat lagi."}
        </p>
      </div>
    );
  }

  if (latestQuery.isError) {
    return (
      <div className="card errorCard" style={{ marginTop: 20 }}>
        <h3>Gagal memuat invoice terbaru</h3>
        <p>
          {latestQuery.error instanceof Error
            ? latestQuery.error.message
            : "Data invoice terbaru tidak dapat diambil saat ini."}
        </p>
      </div>
    );
  }

  const summary = summaryQuery.data;
  const latestInvoices = latestQuery.data;

  return (
    <>
      <div className="dashboardGrid">
        <div className="card metricCard">
          <p className="metricLabel">Total Invoice Bulan Ini</p>
          <h2 className="metricValue">{summary.totalInvoiceThisMonth}</h2>
          <p className="metricSubtext">Volume invoice aktif periode berjalan</p>
        </div>

        <div className="card metricCard">
          <p className="metricLabel">Total Amount Unpaid</p>
          <h2 className="metricValue">{formatRupiah(summary.totalAmountUnpaid)}</h2>
          <p className="metricSubtext">Nominal outstanding yang belum tertagih</p>
        </div>

        <div className="card metricCard">
          <p className="metricLabel">Total Overdue</p>
          <h2 className="metricValue">{summary.totalOverdue}</h2>
          <p className="metricSubtext">Tagihan melewati jatuh tempo</p>
        </div>

        <div className="card metricCard">
          <p className="metricLabel">Total Revenue</p>
          <h2 className="metricValue">{formatRupiah(summary.totalRevenue)}</h2>
          <p className="metricSubtext">Pendapatan terkonfirmasi dari invoice paid</p>
        </div>
      </div>

      <div className="card chartCard" style={{ marginTop: 20 }}>
        <div className="sectionHeader">
          <div>
            <h3>Distribusi Invoice per Status</h3>
            <p className="sectionLead">Komposisi invoice berdasarkan kondisi pembayaran terkini.</p>
          </div>
          <span className="liveBadge">Live</span>
        </div>

        <div className="chartWrap">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={summary.statusDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                label
              >
                {summary.statusDistribution.map((entry) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="statusLegend" aria-label="Status legend">
          {summary.statusDistribution.map((entry) => (
            <div key={entry.name} className="statusLegendItem">
              <span className="legendDot" style={{ backgroundColor: STATUS_COLORS[entry.name] }} />
              <span>{STATUS_LABELS[entry.name] || entry.name}</span>
              <strong>{entry.value}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="sectionHeader">
          <div>
            <h3>5 Invoice Terbaru</h3>
            <p className="sectionLead">Prioritas untuk tindak lanjut penagihan tim finance.</p>
          </div>
          <Link href="/invoices" className="tableActionLink">Lihat semua</Link>
        </div>

        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Amount</th>
                <th>Due Date</th>
              </tr>
            </thead>

            <tbody>
              {latestInvoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <Link href={`/invoices/${invoice.id}`} className="tableLink">
                      {invoice.id}
                    </Link>
                  </td>
                  <td>{invoice.customer?.name || "-"}</td>
                  <td>
                    <span className={`statusPill status-${invoice.status}`}>{invoice.status}</span>
                  </td>
                  <td>{formatRupiah(invoice.amount)}</td>
                  <td>{invoice.due_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default function DashboardOverview() {
  return (
    <DashboardContent />
  );
}

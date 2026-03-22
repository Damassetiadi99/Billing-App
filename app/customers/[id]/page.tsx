"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQueries } from "@tanstack/react-query";
import StatusBadge from "../../components/StatusBadge";
import { getCustomers, getInvoices } from "../../mock/api";
import { formatRupiah } from "../../utils/format";

type Customer = {
  id: string;
  name: string;
  email: string;
  plan: string;
};

type InvoiceStatus = "paid" | "unpaid" | "overdue" | "draft";

type CustomerInvoice = {
  id: string;
  customer_id: string;
  status: InvoiceStatus;
  amount: number;
  due_date: string;
};

export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = typeof params?.id === "string" ? params.id : "";

  const results = useQueries({
    queries: [
      {
        queryKey: ["customer", customerId],
        queryFn: async () => {
          const customers = await getCustomers();
          return customers.find((item: Customer) => item.id === customerId) || null;
        },
        enabled: !!customerId
      },
      {
        queryKey: ["customer-invoices", customerId],
        queryFn: async () => {
          const invoices = await getInvoices();
          return invoices.filter((invoice: CustomerInvoice) => invoice.customer_id === customerId);
        },
        enabled: !!customerId
      }
    ]
  });

  const [customerQuery, invoicesQuery] = results;
  const loading = customerQuery.isLoading || invoicesQuery.isLoading;
  const hasError = customerQuery.isError || invoicesQuery.isError;

  const customer = (customerQuery.data || null) as Customer | null;
  const invoices = (invoicesQuery.data || []) as CustomerInvoice[];

  if (loading) {
    return <div className="card">Loading customer profile...</div>;
  }

  if (hasError) {
    return (
      <div className="card errorCard">
        <h3>Gagal memuat profil customer</h3>
        <p>Terjadi kendala saat mengambil data customer dan invoice.</p>
        <Link href="/customers" className="backLink">Kembali ke daftar customer</Link>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="card">
        <h2>Customer tidak ditemukan</h2>
        <p className="pageLead">ID customer tidak terdaftar pada data billing.</p>
        <Link href="/customers" className="backLink">Kembali ke daftar customer</Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/customers" className="backLink">← Kembali ke Customers</Link>
      <h1 style={{ marginTop: 12 }}>{customer.name}</h1>
      <p className="pageLead">{customer.email} • Paket {customer.plan}</p>

      {(() => {
        const totalSpent = invoices
          .filter((invoice) => invoice.status === "paid")
          .reduce((sum, invoice) => sum + invoice.amount, 0);

        const invoicePerStatus = invoices.reduce(
          (acc, invoice) => {
            const key = invoice.status as InvoiceStatus;
            acc[key] = (acc[key] || 0) + 1;
            return acc;
          },
          { paid: 0, unpaid: 0, overdue: 0, draft: 0 } as Record<InvoiceStatus, number>
        );

        return (
          <div className="profileStatsGrid">
            <div className="card">
              <h4>Total Spent (Paid)</h4>
              <h2>{formatRupiah(totalSpent)}</h2>
            </div>
            <div className="card">
              <h4>Jumlah Invoice</h4>
              <h2>{invoices.length}</h2>
            </div>
            <div className="card">
              <h4>Invoice per Status</h4>
              <p className="pageLead" style={{ marginTop: 0 }}>
                Paid: {invoicePerStatus.paid} | Unpaid: {invoicePerStatus.unpaid}
              </p>
              <p className="pageLead" style={{ marginTop: 0 }}>
                Overdue: {invoicePerStatus.overdue} | Draft: {invoicePerStatus.draft}
              </p>
            </div>
          </div>
        );
      })()}

      <div className="card" style={{ marginTop: 20 }}>
        <h3>Riwayat Invoice</h3>

        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Status</th>
                <th>Amount</th>
                <th>Due Date</th>
              </tr>
            </thead>

            <tbody>
              {invoices.map((invoice: CustomerInvoice) => (
                <tr key={invoice.id}>
                  <td>
                    <Link href={`/invoices/${invoice.id}`} className="tableLink">
                      {invoice.id}
                    </Link>
                  </td>
                  <td>
                    <StatusBadge status={invoice.status} />
                  </td>
                  <td>{formatRupiah(invoice.amount)}</td>
                  <td>{invoice.due_date}</td>
                </tr>
              ))}

              {invoices.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", color: "#6b7280" }}>
                    Belum ada invoice untuk customer ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

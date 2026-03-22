import Link from "next/link";
import { Suspense } from "react";
import InvoiceTable from "../components/InvoiceTable";

export default function InvoicesPage() {
  return (
    <div>
      <h1>Invoices</h1>
      <p className="pageLead">Kelola status invoice, jatuh tempo, dan nilai tagihan pelanggan.</p>

      <div style={{ marginTop: 12 }}>
        <Link href="/invoices/new" className="actionBtn">+ Create Invoice</Link>
      </div>

      <Suspense fallback={<div className="card" style={{ marginTop: 20 }}>Memuat data invoice...</div>}>
        <InvoiceTable />
      </Suspense>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import StatusBadge from "../../components/StatusBadge";
import { addInvoiceNote, getInvoiceById, markInvoiceAsPaid } from "../../mock/api";
import { formatRupiah } from "../../utils/format";

type InvoiceItem = {
  name: string;
  qty: number;
  unit: string;
  price: number;
};

type InvoiceDetail = {
  id: string;
  customer_id: string;
  status: string;
  amount: number;
  due_date: string;
  items: InvoiceItem[];
  notes?: string[];
  customer?: {
    name: string;
    email: string;
  };
};

export default function InvoiceDetailPage() {
  const queryClient = useQueryClient();
  const params = useParams();
  const invoiceId = typeof params?.id === "string" ? params.id : "";
  const [noteInput, setNoteInput] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const invoiceQuery = useQuery({
    queryKey: ["invoice", invoiceId],
    queryFn: () => getInvoiceById(invoiceId),
    enabled: !!invoiceId
  });

  const markPaidMutation = useMutation({
    mutationFn: () => markInvoiceAsPaid(invoiceId),
    onMutate: async () => {
      setActionMessage("");
      await queryClient.cancelQueries({ queryKey: ["invoice", invoiceId] });

      const previousInvoice = queryClient.getQueryData(["invoice", invoiceId]);

      queryClient.setQueryData(["invoice", invoiceId], (old) => {
        if (!old) return old;
        return {
          ...old,
          status: "paid"
        };
      });

      return { previousInvoice };
    },
    onError: (error, _variables, context) => {
      if (context?.previousInvoice) {
        queryClient.setQueryData(["invoice", invoiceId], context.previousInvoice);
      }

      setActionMessage(
        error instanceof Error
          ? error.message
          : "Gagal update status invoice. Silakan coba lagi."
      );
    },
    onSuccess: () => {
      setActionMessage("Status invoice berhasil diperbarui menjadi paid.");
      queryClient.invalidateQueries({ queryKey: ["invoice-list"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-latest-invoices"] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice", invoiceId] });
    }
  });

  const addNoteMutation = useMutation({
    mutationFn: (note: string) => addInvoiceNote(invoiceId, note),
    onSuccess: (updatedInvoice) => {
      setActionMessage("Catatan berhasil ditambahkan.");
      setNoteInput("");
      queryClient.setQueryData(["invoice", invoiceId], updatedInvoice);
    },
    onError: (error) => {
      setActionMessage(
        error instanceof Error
          ? error.message
          : "Gagal menambahkan catatan."
      );
    }
  });

  const onDownloadPdf = () => {
    // Simulasi proses download PDF sesuai requirement.
    console.log(`Download PDF invoice: ${invoiceId}`);
    setActionMessage("Simulasi download PDF dijalankan. Cek console browser.");
  };

  if (invoiceQuery.isLoading) {
    return <div className="card">Loading detail invoice...</div>;
  }

  if (invoiceQuery.isError) {
    return (
      <div className="card errorCard">
        <h3>Gagal memuat detail invoice</h3>
        <p>
          {invoiceQuery.error instanceof Error
            ? invoiceQuery.error.message
            : "Terjadi kendala saat mengambil detail invoice."}
        </p>
        <Link href="/invoices" className="backLink">Kembali ke daftar invoice</Link>
      </div>
    );
  }

  const invoice = invoiceQuery.data as InvoiceDetail | null;

  if (!invoice) {
    return (
      <div className="card">
        <h2>Invoice tidak ditemukan</h2>
        <p className="pageLead">Silakan cek kembali nomor invoice yang dipilih.</p>
        <Link href="/invoices" className="backLink">Kembali ke daftar invoice</Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/invoices" className="backLink">← Kembali ke Invoices</Link>
      <h1 style={{ marginTop: 12 }}>{invoice.id}</h1>
      <p className="pageLead">
        {invoice.customer?.name || "Customer tidak ditemukan"} • {invoice.customer?.email || "-"}
      </p>

      {actionMessage && (
        <p className="pageLead" style={{ marginTop: 6 }}>{actionMessage}</p>
      )}

      <div className="profileStatsGrid">
        <div className="card">
          <h4>Status</h4>
          <h2 style={{ textTransform: "capitalize" }}>
            <StatusBadge status={invoice.status} />
          </h2>
        </div>
        <div className="card">
          <h4>Due Date</h4>
          <h2>{invoice.due_date}</h2>
        </div>
        <div className="card">
          <h4>Total Amount</h4>
          <h2>{formatRupiah(invoice.amount)}</h2>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h3>Aksi Invoice</h3>

        <div className="tableToolbar" style={{ marginTop: 10 }}>
          <button
            type="button"
            className="pageButton"
            onClick={() => markPaidMutation.mutate()}
            disabled={
              markPaidMutation.isPending
              || !["unpaid", "overdue"].includes(invoice.status)
            }
          >
            {markPaidMutation.isPending ? "Menyimpan..." : "Tandai Lunas"}
          </button>

          <button
            type="button"
            className="pageButton"
            onClick={onDownloadPdf}
          >
            Download PDF
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h3>Invoice Items</h3>

        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Unit</th>
                <th>Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={`${item.name}-${item.unit}`}>
                  <td>{item.name}</td>
                  <td>{item.qty}</td>
                  <td>{item.unit}</td>
                  <td>{formatRupiah(item.price)}</td>
                  <td>{formatRupiah(item.qty * item.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h3>Tambah Catatan</h3>

        <textarea
          className="filterInput"
          style={{ width: "100%", minHeight: 90, resize: "vertical" }}
          placeholder="Tambahkan catatan internal untuk invoice ini..."
          value={noteInput}
          onChange={(event) => setNoteInput(event.target.value)}
        />

        <div className="tableToolbar" style={{ marginTop: 10 }}>
          <button
            type="button"
            className="pageButton"
            onClick={() => addNoteMutation.mutate(noteInput)}
            disabled={addNoteMutation.isPending}
          >
            {addNoteMutation.isPending ? "Menyimpan catatan..." : "Simpan Catatan"}
          </button>
        </div>

        <div style={{ marginTop: 12 }}>
          {(invoice.notes || []).length === 0 ? (
            <p className="pageLead" style={{ marginTop: 0 }}>Belum ada catatan.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              {(invoice.notes || []).map((note, index) => (
                <li key={`${note}-${index}`}>{note}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

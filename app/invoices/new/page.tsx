"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { createInvoice, getCustomers } from "../../mock/api";
import { formatRupiah } from "../../utils/format";

const itemSchema = z.object({
  name: z.string().trim().min(1, "Nama layanan wajib diisi"),
  qty: z.number().int().positive("Qty harus angka positif"),
  unit: z.string().trim().min(1, "Unit wajib diisi"),
  price: z.number().positive("Harga harus angka positif")
});

const parseNumericInput = (value: unknown) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : Number.NaN;
  }

  const raw = String(value ?? "").trim();
  if (!raw) return Number.NaN;

  // Terima format umum: 500000, 500.000, 500,000.
  const digitsOnly = raw.replace(/\D/g, "");
  if (!digitsOnly) return Number.NaN;

  return Number(digitsOnly);
};

const invoiceSchema = z.object({
  customer_id: z.string().trim().min(1, "Customer wajib dipilih"),
  due_date: z.string().min(1, "Due date wajib diisi").refine((value) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(value);
    dueDate.setHours(0, 0, 0, 0);

    return !Number.isNaN(dueDate.getTime()) && dueDate >= today;
  }, "Due date tidak boleh di masa lalu"),
  status: z.enum(["draft", "unpaid"]),
  items: z.array(itemSchema).min(1, "Minimal 1 item layanan")
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

type Customer = {
  id: string;
  name: string;
};

export default function NewInvoicePage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const customersQuery = useQuery({
    queryKey: ["customers"],
    queryFn: getCustomers
  });

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    setError
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      customer_id: "",
      due_date: "",
      status: "draft",
      items: [{ name: "", qty: 1, unit: "", price: 10000 }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items"
  });

  const watchedItems = useWatch({ control, name: "items" });
  const totalAmount = useMemo(() => {
    return (watchedItems || []).reduce((sum, item) => {
      return sum + Number(item?.qty || 0) * Number(item?.price || 0);
    }, 0);
  }, [watchedItems]);

  const createInvoiceMutation = useMutation({
    mutationFn: createInvoice,
    onSuccess: (newInvoice) => {
      queryClient.invalidateQueries({ queryKey: ["invoice-list"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-latest-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      router.push(`/invoices/${newInvoice.id}`);
    },
    onError: (error) => {
      setError("root", {
        type: "server",
        message: error instanceof Error ? error.message : "Gagal membuat invoice."
      });
    }
  });

  const onSubmit = (values: InvoiceFormValues) => {
    createInvoiceMutation.mutate(values);
  };

  if (customersQuery.isLoading) {
    return <div className="card">Loading data customer...</div>;
  }

  if (customersQuery.isError) {
    return (
      <div className="card errorCard">
        <h3>Gagal memuat data customer</h3>
        <p>Silakan refresh halaman dan coba lagi.</p>
      </div>
    );
  }

  const customers = (customersQuery.data || []) as Customer[];

  return (
    <div>
      <Link href="/invoices" className="backLink">← Kembali ke Invoices</Link>
      <h1 style={{ marginTop: 12 }}>Create Invoice</h1>
      <p className="pageLead">Buat invoice baru dengan item layanan fleksibel.</p>

      <form className="card" style={{ marginTop: 20 }} onSubmit={handleSubmit(onSubmit)}>
        <div className="tableToolbar">
          <select className="filterSelect" {...register("customer_id")}> 
            <option value="">Pilih Customer</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </select>

          <input className="filterInput" type="date" {...register("due_date")} />

          <select className="filterSelect" {...register("status")}>
            <option value="draft">Draft</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>

        {errors.customer_id && <p className="pageLead">{errors.customer_id.message}</p>}
        {errors.due_date && <p className="pageLead">{errors.due_date.message}</p>}
        {errors.status && <p className="pageLead">{errors.status.message}</p>}

        <h3>Item Layanan</h3>

        {fields.map((field, index) => (
          <div key={field.id} style={{ marginBottom: 10 }}>
            <div className="tableToolbar">
              <input
                className="filterInput"
                placeholder="Nama layanan"
                {...register(`items.${index}.name`)}
              />

              <input
                className="filterInput"
                type="number"
                min="1"
                step="1"
                placeholder="Qty"
                {...register(`items.${index}.qty`, {
                  setValueAs: (value) => parseNumericInput(value)
                })}
              />

              <input
                className="filterInput"
                placeholder="Unit"
                {...register(`items.${index}.unit`)}
              />

              <input
                className="filterInput"
                type="text"
                inputMode="numeric"
                placeholder="Harga satuan"
                {...register(`items.${index}.price`, {
                  setValueAs: (value) => parseNumericInput(value)
                })}
              />

              <button
                type="button"
                className="pageButton"
                onClick={() => remove(index)}
                disabled={fields.length === 1}
              >
                Hapus
              </button>
            </div>

            {errors.items?.[index]?.name && (
              <p className="pageLead">{errors.items[index]?.name?.message}</p>
            )}
            {errors.items?.[index]?.qty && (
              <p className="pageLead">{errors.items[index]?.qty?.message}</p>
            )}
            {errors.items?.[index]?.unit && (
              <p className="pageLead">{errors.items[index]?.unit?.message}</p>
            )}
            {errors.items?.[index]?.price && (
              <p className="pageLead">{errors.items[index]?.price?.message}</p>
            )}
          </div>
        ))}

        <button
          type="button"
          className="pageButton"
          onClick={() => append({ name: "", qty: 1, unit: "", price: 10000 })}
        >
          + Tambah Item
        </button>

        <div className="card" style={{ marginTop: 16 }}>
          <h4>Total Tagihan Realtime</h4>
          <h2>{formatRupiah(totalAmount)}</h2>
        </div>

        {errors.root?.message && (
          <p className="pageLead" style={{ marginTop: 10 }}>{errors.root.message}</p>
        )}

        <div className="tableToolbar" style={{ marginTop: 14 }}>
          <button type="submit" className="pageButton" disabled={createInvoiceMutation.isPending}>
            {createInvoiceMutation.isPending ? "Menyimpan..." : "Buat Invoice"}
          </button>
        </div>
      </form>
    </div>
  );
}

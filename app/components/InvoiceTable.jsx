"use client";

import Link from "next/link";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable
} from "@tanstack/react-table";
import {
  keepPreviousData,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getInvoiceList } from "../mock/api";
import StatusBadge from "./StatusBadge";
import { formatRupiah } from "../utils/format";

const PAGE_SIZE = 10;
const columnHelper = createColumnHelper();

export default function InvoiceTable() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = searchParams.get("status") || "all";
  const sortBy = searchParams.get("sortBy") || "due_date";
  const sortDir = searchParams.get("sortDir") || "desc";
  const search = searchParams.get("search") || "";
  const page = Math.max(1, Number(searchParams.get("page") || 1));

  const setQueryParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "" || value === "all") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    router.replace(`${pathname}?${params.toString()}`);
  };

  const queryParams = { page, status, sortBy, sortDir, search, limit: PAGE_SIZE };

  const invoiceQuery = useQuery({
    queryKey: ["invoice-list", queryParams],
    queryFn: () => getInvoiceList(queryParams),
    placeholderData: keepPreviousData
  });

  const data = invoiceQuery.data?.items || [];
  const pagination = invoiceQuery.data?.pagination;
  const hasNextPage = (pagination?.page || 1) < (pagination?.totalPages || 1);

  const columns = [
    columnHelper.accessor("id", {
      header: "Invoice",
      cell: (info) => (
        <Link href={`/invoices/${info.getValue()}`} className="tableLink">
          {info.getValue()}
        </Link>
      )
    }),
    columnHelper.accessor((row) => row.customer?.name || "-", {
      id: "customer",
      header: "Customer",
      cell: (info) => {
        const row = info.row.original;
        return (
          <>
            <b>{row.customer?.name || "-"}</b>
            <br />
            <small>{row.customer?.email || "-"}</small>
          </>
        );
      }
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: (info) => <StatusBadge status={info.getValue()} />
    }),
    columnHelper.accessor("amount", {
      header: () => (
        <button
          type="button"
          className="sortHeaderBtn"
          onClick={() => {
            const nextDir = sortBy === "amount" && sortDir === "asc" ? "desc" : "asc";
            setQueryParams({ sortBy: "amount", sortDir: nextDir, page: 1 });
          }}
        >
          Amount {sortBy === "amount" ? (sortDir === "asc" ? "↑" : "↓") : ""}
        </button>
      ),
      cell: (info) => formatRupiah(info.getValue())
    }),
    columnHelper.accessor("due_date", {
      header: () => (
        <button
          type="button"
          className="sortHeaderBtn"
          onClick={() => {
            const nextDir = sortBy === "due_date" && sortDir === "asc" ? "desc" : "asc";
            setQueryParams({ sortBy: "due_date", sortDir: nextDir, page: 1 });
          }}
        >
          Due Date {sortBy === "due_date" ? (sortDir === "asc" ? "↑" : "↓") : ""}
        </button>
      ),
      cell: (info) => info.getValue()
    })
  ];

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: pagination?.totalPages || 1,
    state: {
      pagination: {
        pageIndex: Math.max((pagination?.page || 1) - 1, 0),
        pageSize: PAGE_SIZE
      }
    }
  });

  const prefetchNextPage = () => {
    if (!hasNextPage) return;

    const nextParams = {
      ...queryParams,
      page: page + 1
    };

    queryClient.prefetchQuery({
      queryKey: ["invoice-list", nextParams],
      queryFn: () => getInvoiceList(nextParams)
    });
  };

  if (invoiceQuery.isLoading) {
    return (
      <div className="card" style={{ marginTop: 20 }}>
        <h3>Invoices</h3>
        <div className="skeleton skeletonRow" />
        <div className="skeleton skeletonRow" />
        <div className="skeleton skeletonRow" />
      </div>
    );
  }

  if (invoiceQuery.isError) {
    return (
      <div className="card errorCard" style={{ marginTop: 20 }}>
        <h3>Gagal memuat data invoice</h3>
        <p>
          {invoiceQuery.error instanceof Error
            ? invoiceQuery.error.message
            : "Terjadi kendala saat mengambil data invoice. Coba beberapa saat lagi."}
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ marginTop: 20 }}>
      <h3>Invoices</h3>

      <div className="tableToolbar">
        <input
          className="filterInput"
          type="text"
          placeholder="Cari invoice ID atau nama customer..."
          value={search}
          onChange={(event) => {
            setQueryParams({ search: event.target.value, page: 1 });
          }}
        />

        <select
          className="filterSelect"
          value={status}
          onChange={(event) => {
            setQueryParams({ status: event.target.value, page: 1 });
          }}
        >
          <option value="all">Semua Status</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="overdue">Overdue</option>
          <option value="draft">Draft</option>
        </select>

        <span className="sortHint">Klik header `Amount` atau `Due Date` untuk sort.</span>
      </div>

      <div className="tableWrap">
        <table className="table">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}

            {data.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "#6b7280" }}>
                  Tidak ada invoice yang sesuai filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="paginationBar">
        <small>
          Menampilkan {data.length} dari {pagination?.totalItems || 0} invoice
        </small>

        <div className="paginationControls">
          <button
            type="button"
            className="pageButton"
            onClick={() => {
              table.previousPage();
              setQueryParams({ page: Math.max(1, page - 1) });
            }}
            disabled={!table.getCanPreviousPage()}
          >
            Prev
          </button>

          <span className="pageIndicator">
            Page {pagination?.page || 1} / {pagination?.totalPages || 1}
          </span>

          <button
            type="button"
            className="pageButton"
            onMouseEnter={prefetchNextPage}
            onFocus={prefetchNextPage}
            onClick={() => {
              table.nextPage();
              setQueryParams({ page: page + 1 });
            }}
            disabled={!table.getCanNextPage()}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
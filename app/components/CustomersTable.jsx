"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCustomers, getInvoices } from "../mock/api";

const PAGE_SIZE = 7;

export default function CustomersTable() {
  const [customers, setCustomers] = useState([]);
  const [invoiceCountByCustomer, setInvoiceCountByCustomer] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    Promise.all([getCustomers(), getInvoices()]).then(([customerData, invoices]) => {
      setCustomers(customerData);

      const counts = invoices.reduce((acc, invoice) => {
        acc[invoice.customer_id] = (acc[invoice.customer_id] || 0) + 1;
        return acc;
      }, {});

      setInvoiceCountByCustomer(counts);
    });
  }, []);

  const filteredCustomers = customers.filter((customer) => {
    const keyword = searchTerm.trim().toLowerCase();
    const matchesKeyword =
      keyword.length === 0
      || customer.name.toLowerCase().includes(keyword)
      || customer.email.toLowerCase().includes(keyword);

    const matchesPlan = planFilter === "all" || customer.plan === planFilter;
    return matchesKeyword && matchesPlan;
  });

  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleCustomers = filteredCustomers.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <div className="card" style={{ marginTop: 20 }}>
      <h3>Customers</h3>

      <div className="tableToolbar">
        <input
          className="filterInput"
          type="text"
          placeholder="Cari nama atau email customer..."
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setCurrentPage(1);
          }}
        />

        <select
          className="filterSelect"
          value={planFilter}
          onChange={(event) => {
            setPlanFilter(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="all">Semua Plan</option>
          <option value="starter">Starter</option>
          <option value="business">Business</option>
          <option value="enterprise">Enterprise</option>
        </select>
      </div>

      <div className="tableWrap">
        <table className="table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Email</th>
              <th>Plan</th>
              <th>Total Invoices</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {visibleCustomers.map((customer) => (
              <tr key={customer.id}>
                <td>
                  <Link href={`/customers/${customer.id}`} className="tableLink">
                    <b>{customer.name}</b>
                  </Link>
                </td>
                <td>{customer.email}</td>
                <td style={{ textTransform: "capitalize" }}>{customer.plan}</td>
                <td>{invoiceCountByCustomer[customer.id] || 0}</td>
                <td>
                  <Link href={`/customers/${customer.id}`} className="actionBtn">
                    Lihat Profile
                  </Link>
                </td>
              </tr>
            ))}

            {visibleCustomers.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "#6b7280" }}>
                  Tidak ada customer yang sesuai filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="paginationBar">
        <small>
          Menampilkan {visibleCustomers.length} dari {filteredCustomers.length} customer
        </small>

        <div className="paginationControls">
          <button
            type="button"
            className="pageButton"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Prev
          </button>

          <span className="pageIndicator">
            Page {currentPage} / {totalPages}
          </span>

          <button
            type="button"
            className="pageButton"
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

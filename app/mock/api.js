"use client";

import { invoices as seedInvoices } from "./invoices";
import { customers as seedCustomers } from "./customers";
import { getData, setData, INV_KEY, CUST_KEY } from "../utils/storage";

const mergeById = (storedData, seedData) => {
  const knownIds = new Set((storedData || []).map((item) => item.id));
  const missingSeedItems = seedData.filter((item) => !knownIds.has(item.id));
  return [...(storedData || []), ...missingSeedItems];
};

const init = () => {
  const storedInvoices = getData(INV_KEY);
  if (!storedInvoices) {
    setData(INV_KEY, seedInvoices);
  } else {
    const mergedInvoices = mergeById(storedInvoices, seedInvoices);
    if (mergedInvoices.length !== storedInvoices.length) {
      setData(INV_KEY, mergedInvoices);
    }
  }

  const storedCustomers = getData(CUST_KEY);
  if (!storedCustomers) {
    setData(CUST_KEY, seedCustomers);
  } else {
    const mergedCustomers = mergeById(storedCustomers, seedCustomers);
    if (mergedCustomers.length !== storedCustomers.length) {
      setData(CUST_KEY, mergedCustomers);
    }
  }
};

export const getInvoices = async () => {
  init();

  const invoices = getData(INV_KEY) || [];
  const customers = getData(CUST_KEY) || [];

  return invoices.map((inv) => ({
    ...inv,
    notes: inv.notes || [],
    customer: customers.find((c) => c.id === inv.customer_id)
  }));
};

export const getInvoiceList = async ({
  page = 1,
  limit = 10,
  status = "all",
  search = "",
  sortBy = "due_date",
  sortDir = "desc"
} = {}) => {
  const invoices = await getInvoices();

  const normalizedSearch = search.trim().toLowerCase();
  const filtered = invoices.filter((invoice) => {
    const matchesStatus = status === "all" || invoice.status === status;
    const matchesSearch =
      normalizedSearch.length === 0
      || invoice.id.toLowerCase().includes(normalizedSearch)
      || (invoice.customer?.name || "").toLowerCase().includes(normalizedSearch);

    return matchesStatus && matchesSearch;
  });

  const sorted = [...filtered].sort((a, b) => {
    let compareValue = 0;

    if (sortBy === "amount") {
      compareValue = a.amount - b.amount;
    } else {
      compareValue = new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    }

    return sortDir === "asc" ? compareValue : -compareValue;
  });

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.max(1, Number(limit) || 10);
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit));
  const currentPage = Math.min(safePage, totalPages);

  const startIndex = (currentPage - 1) * safeLimit;
  const items = sorted.slice(startIndex, startIndex + safeLimit);

  return {
    items,
    pagination: {
      page: currentPage,
      limit: safeLimit,
      totalItems,
      totalPages
    }
  };
};

export const getSummary = async () => {
  init();

  const data = getData(INV_KEY) || [];

  const total = data.reduce((sum, invoice) => sum + invoice.amount, 0);
  const paid = data
    .filter((invoice) => invoice.status === "paid")
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  return {
    total,
    paid,
    unpaid: total - paid
  };
};

export const getDashboardSummary = async () => {
  const invoices = await getInvoices();
  const today = new Date();

  const totalInvoiceThisMonth = invoices.filter((invoice) => {
    const dueDate = new Date(invoice.due_date);
    return (
      dueDate.getMonth() === today.getMonth()
      && dueDate.getFullYear() === today.getFullYear()
    );
  }).length;

  const totalAmountUnpaid = invoices
    .filter((invoice) => invoice.status === "unpaid")
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  const totalOverdue = invoices.filter((invoice) => invoice.status === "overdue").length;
  const totalRevenue = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  const statusDistribution = ["paid", "unpaid", "overdue"].map((status) => ({
    name: status,
    value: invoices.filter((invoice) => invoice.status === status).length
  }));

  return {
    totalInvoiceThisMonth,
    totalAmountUnpaid,
    totalOverdue,
    totalRevenue,
    statusDistribution
  };
};

export const getLatestInvoices = async (limit = 5) => {
  const invoices = await getInvoices();

  return [...invoices]
    .sort((a, b) => new Date(b.due_date).getTime() - new Date(a.due_date).getTime())
    .slice(0, limit);
};

export const getInvoiceById = async (invoiceId) => {
  const invoices = await getInvoices();
  return invoices.find((invoice) => invoice.id === invoiceId) || null;
};

export const markInvoiceAsPaid = async (invoiceId) => {
  init();

  const invoices = getData(INV_KEY) || [];
  const index = invoices.findIndex((invoice) => invoice.id === invoiceId);

  if (index === -1) {
    throw new Error("Invoice tidak ditemukan.");
  }

  const target = invoices[index];
  if (target.status !== "unpaid" && target.status !== "overdue") {
    throw new Error("Hanya invoice unpaid atau overdue yang bisa ditandai lunas.");
  }

  const updated = {
    ...target,
    status: "paid"
  };

  const nextInvoices = [...invoices];
  nextInvoices[index] = updated;
  setData(INV_KEY, nextInvoices);

  const customers = getData(CUST_KEY) || [];
  return {
    ...updated,
    notes: updated.notes || [],
    customer: customers.find((customer) => customer.id === updated.customer_id)
  };
};

export const addInvoiceNote = async (invoiceId, note) => {
  init();

  const normalizedNote = (note || "").trim();
  if (!normalizedNote) {
    throw new Error("Catatan tidak boleh kosong.");
  }

  const invoices = getData(INV_KEY) || [];
  const index = invoices.findIndex((invoice) => invoice.id === invoiceId);

  if (index === -1) {
    throw new Error("Invoice tidak ditemukan.");
  }

  const target = invoices[index];
  const updated = {
    ...target,
    notes: [...(target.notes || []), normalizedNote]
  };

  const nextInvoices = [...invoices];
  nextInvoices[index] = updated;
  setData(INV_KEY, nextInvoices);

  const customers = getData(CUST_KEY) || [];
  return {
    ...updated,
    customer: customers.find((customer) => customer.id === updated.customer_id)
  };
};

export const createInvoice = async ({
  customer_id,
  due_date,
  status,
  items
}) => {
  init();

  const allowedStatus = new Set(["draft", "unpaid"]);
  if (!customer_id) throw new Error("Customer wajib dipilih.");
  if (!due_date) throw new Error("Due date wajib diisi.");
  if (!allowedStatus.has(status)) {
    throw new Error("Status awal harus draft atau unpaid.");
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Minimal harus ada 1 item layanan.");
  }

  const customers = getData(CUST_KEY) || [];
  const customer = customers.find((item) => item.id === customer_id);
  if (!customer) throw new Error("Customer tidak valid.");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(due_date);
  dueDate.setHours(0, 0, 0, 0);
  if (Number.isNaN(dueDate.getTime()) || dueDate < today) {
    throw new Error("Due date tidak boleh di masa lalu.");
  }

  const normalizedItems = items.map((item) => {
    const name = (item.name || "").trim();
    const unit = (item.unit || "").trim();
    const qty = Number(item.qty);
    const price = Number(item.price);

    if (!name) throw new Error("Nama layanan wajib diisi.");
    if (!unit) throw new Error("Unit wajib diisi.");
    if (!Number.isFinite(qty) || qty <= 0) {
      throw new Error("Qty harus angka positif.");
    }
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error("Harga harus angka positif.");
    }

    return { name, qty, unit, price };
  });

  const amount = normalizedItems.reduce((sum, item) => sum + item.qty * item.price, 0);

  const invoices = getData(INV_KEY) || [];
  const currentYear = new Date().getFullYear();
  const maxSequence = invoices.reduce((max, invoice) => {
    const match = String(invoice.id || "").match(/^INV-(\d{4})-(\d+)$/);
    if (!match) return max;
    if (Number(match[1]) !== currentYear) return max;
    return Math.max(max, Number(match[2]));
  }, 0);

  const newId = `INV-${currentYear}-${String(maxSequence + 1).padStart(3, "0")}`;
  const newInvoice = {
    id: newId,
    customer_id,
    status,
    amount,
    due_date,
    items: normalizedItems,
    notes: []
  };

  setData(INV_KEY, [...invoices, newInvoice]);

  return {
    ...newInvoice,
    customer
  };
};

export const getCustomers = async () => {
  init();
  return getData(CUST_KEY) || [];
};

export const getCustomerProfile = async (customerId) => {
  const [customers, invoices] = await Promise.all([getCustomers(), getInvoices()]);

  const customer = customers.find((item) => item.id === customerId);
  if (!customer) return null;

  const customerInvoices = invoices.filter((invoice) => invoice.customer_id === customerId);
  const totalAmount = customerInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const paidAmount = customerInvoices
    .filter((invoice) => invoice.status === "paid")
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  return {
    customer,
    invoices: customerInvoices,
    stats: {
      totalInvoices: customerInvoices.length,
      totalAmount,
      paidAmount,
      unpaidAmount: totalAmount - paidAmount
    }
  };
};

export const getReportStats = async () => {
  const data = await getInvoices();

  const statusCount = data.reduce(
    (acc, invoice) => {
      const key = invoice.status;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    },
    { paid: 0, unpaid: 0, overdue: 0, draft: 0 }
  );

  const upcomingDues = data
    .filter((invoice) => invoice.status !== "paid")
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
    .slice(0, 5);

  return {
    invoices: data.length,
    customers: new Set(data.map((invoice) => invoice.customer_id)).size,
    statusCount,
    upcomingDues
  };
};

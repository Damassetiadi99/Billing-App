export const invoices = [
  {
    id: "INV-2024-001",
    customer_id: "cust-01",
    status: "paid",
    amount: 2450000,
    due_date: "2024-12-31",
    items: [
      { name: "Compute 4vCPU", qty: 30, unit: "days", price: 50000 }
    ]
  },
  {
    id: "INV-2024-002",
    customer_id: "cust-02",
    status: "unpaid",
    amount: 1500000,
    due_date: "2024-12-25",
    items: [
      { name: "Storage 500GB", qty: 1, unit: "month", price: 1500000 }
    ]
  },
  {
    id: "INV-2024-003",
    customer_id: "cust-03",
    status: "overdue",
    amount: 7200000,
    due_date: "2024-11-30",
    items: [
      { name: "Kubernetes Cluster", qty: 3, unit: "month", price: 2400000 }
    ]
  },
  {
    id: "INV-2024-004",
    customer_id: "cust-04",
    status: "draft",
    amount: 980000,
    due_date: "2025-01-15",
    items: [
      { name: "Backup Snapshot", qty: 14, unit: "days", price: 70000 }
    ]
  }
];
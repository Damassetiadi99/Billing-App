import CustomersTable from "../components/CustomersTable";

export default function CustomersPage() {
  return (
    <div>
      <h1>Customers</h1>
      <p className="pageLead">Pantau profil customer, paket langganan, dan aktivitas billing mereka.</p>
      <CustomersTable />
    </div>
  );
}

import ReportsOverview from "../components/ReportsOverview";

export default function ReportsPage() {
  return (
    <div>
      <h1>Reports</h1>
      <p className="pageLead">Lihat ringkasan performa billing dan daftar tagihan yang perlu prioritas.</p>
      <ReportsOverview />
    </div>
  );
}

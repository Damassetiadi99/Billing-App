import DashboardOverview from "./components/DashboardOverview";

export default function Home() {
  const today = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full"
  }).format(new Date());

  return (
    <div className="dashboardPage">
      <section className="pageHero">
        <div>
          <p className="heroEyebrow">Billing Command Center</p>
          <h1>Dashboard Keuangan</h1>
          <p className="pageLead">
            Pantau performa penagihan, status invoice, dan arus pendapatan harian dalam satu panel operasional.
          </p>
        </div>
        <div className="heroMeta" aria-label="Konteks Dashboard">
          <p className="heroMetaLabel">Snapshot Hari Ini</p>
          <p className="heroMetaValue">{today}</p>
        </div>
      </section>

      <DashboardOverview />
    </div>
  );
}
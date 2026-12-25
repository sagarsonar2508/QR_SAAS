import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { dashboardStats } from "@/lib/stats";
import FirstCode from "@/components/qr/FirstCode";
import Chart from "@/components/Chart";
import Stat from "@/components/Stat";
import { typeLook } from "@/components/site/looks";
import Tile from "@/components/site/Tile";

export const dynamic = "force-dynamic";

const DEVICE: Record<string, string> = { mobile: "Phone", tablet: "Tablet", desktop: "Computer" };

export default async function DashboardPage() {
  const user = await requireUser();
  const stats = await dashboardStats(user.id);

  if (stats.totalQrs === 0) return <FirstCode name={user.name.split(" ")[0]} />;

  const lineOption = {
    grid: { left: 40, right: 16, top: 20, bottom: 30 },
    xAxis: {
      type: "category",
      data: stats.daily.map((d) => d.day.slice(5)),
      axisLine: { lineStyle: { color: "#dde5e0" } },
      axisLabel: { color: "#56655d", fontSize: 13 },
    },
    yAxis: {
      type: "value",
      minInterval: 1,
      splitLine: { lineStyle: { color: "#ebf0ed" } },
      axisLabel: { color: "#56655d", fontSize: 13 },
    },
    tooltip: { trigger: "axis" },
    series: [
      {
        type: "line",
        data: stats.daily.map((d) => d.count),
        smooth: true,
        symbol: "none",
        lineStyle: { color: "#2f8c69", width: 3 },
        areaStyle: { color: "rgba(47,140,105,0.14)" },
      },
    ],
  };

  const deviceOption = {
    tooltip: { trigger: "item" },
    legend: { bottom: 0, textStyle: { color: "#56655d", fontSize: 13 } },
    color: ["#2f8c69", "#f0a878", "#7fb3dc", "#b7a6e6"],
    series: [
      {
        type: "pie",
        radius: ["45%", "70%"],
        center: ["50%", "42%"],
        data: stats.devices.map((d) => ({ name: DEVICE[d.device ?? ""] ?? "Other", value: d.count })),
        label: { show: false },
      },
    ],
  };

  const best = stats.topQrs[0]?.scanCount ? stats.topQrs[0] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="sign-type text-3xl">Hello {user.name.split(" ")[0]}</h1>
          <p className="mt-1 text-lg text-gray-600">
            {stats.scansToday === 0
              ? "Nobody has scanned yet today."
              : `${stats.scansToday} ${Number(stats.scansToday) === 1 ? "scan" : "scans"} so far today.`}
          </p>
        </div>
        <Link href="/qrcodes/new" className="btn">
          <Plus className="h-5 w-5" /> Make a new code
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Your codes">{stats.totalQrs}</Stat>
        <Stat label="All scans">{stats.totalScans}</Stat>
        <Stat label="Scans today">{stats.scansToday}</Stat>
        <Stat label="Most scanned">{best?.name ?? "No scans yet"}</Stat>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 sm:p-6 lg:col-span-2">
          <h2 className="mb-2 text-xl font-bold">Scans in the last 30 days</h2>
          <Chart option={lineOption} className="h-64 w-full" />
        </div>
        <div className="card p-5 sm:p-6">
          <h2 className="mb-2 text-xl font-bold">What people scan with</h2>
          {stats.devices.length ? (
            <Chart option={deviceOption} className="h-64 w-full" />
          ) : (
            <p className="text-gray-600">You&apos;ll see phones and tablets here after people scan.</p>
          )}
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <h2 className="mb-3 text-xl font-bold">Your busiest codes</h2>
          <ul className="-mx-2">
            {stats.topQrs.map((q) => (
              <li key={q.id}>
                <Link href={`/qrcodes/${q.id}`} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-mint">
                  <Tile {...typeLook(q.type)} small />
                  <span className="min-w-0 flex-1 truncate font-bold">{q.name}</span>
                  <span className="shrink-0 text-gray-600">{q.scanCount} scans</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5 sm:p-6">
          <h2 className="mb-3 text-xl font-bold">Where people scan</h2>
          {stats.cities.length === 0 ? (
            <p className="text-gray-600">You&apos;ll see cities here after people scan.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {stats.cities.map((c) => (
                <li key={c.city} className="flex items-center justify-between py-3">
                  <span className="font-bold">{c.city}</span>
                  <span className="text-gray-600">{c.count} scans</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

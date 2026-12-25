import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { db, feedback, qrCodes } from "@/db";
import { requireUser } from "@/lib/auth";
import { qrStats } from "@/lib/stats";
import { QR_TYPES } from "@/lib/qr-types";
import { appUrl } from "@/lib/qr-image";
import Chart from "@/components/Chart";
import LocalTime from "@/components/LocalTime";
import FeedbackList from "@/components/FeedbackList";
import Stat from "@/components/Stat";
import { typeLook } from "@/components/site/looks";
import Tile from "@/components/site/Tile";
import CopyButton from "@/components/CopyButton";
import QrActions from "@/components/qr/QrActions";

export const dynamic = "force-dynamic";

export default async function QrDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const [qr] = await db
    .select()
    .from(qrCodes)
    .where(and(eq(qrCodes.id, id), eq(qrCodes.userId, user.id)))
    .limit(1);
  if (!qr) notFound();

  const stats = await qrStats(qr.id);
  const shortUrl = `${appUrl()}/${qr.code}`;

  const feedbackEntries =
    qr.type === "feedback"
      ? await db
          .select()
          .from(feedback)
          .where(eq(feedback.qrId, qr.id))
          .orderBy(desc(feedback.createdAt))
          .limit(50)
      : [];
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

  const image = `/api/qrcodes/${qr.id}/image`;
  const downloads = [
    { label: "Picture", note: "For your phone, WhatsApp or a document", href: `${image}?size=1024&download=1` },
    { label: "Large picture", note: "For posters", href: `${image}?size=2048&download=1` },
    { label: "Print shop file (SVG)", note: "Stays sharp at any size", href: `${image}?format=svg&download=1` },
  ];

  return (
    <div className="space-y-6">
      <Link href="/qrcodes" className="inline-flex items-center gap-1.5 font-bold text-gray-600 hover:text-ink">
        <ArrowLeft className="h-5 w-5" /> My codes
      </Link>

      <div className="flex min-w-0 items-center gap-4">
        <Tile {...typeLook(qr.type)} />
        <div className="min-w-0">
          <h1 className="sign-type text-2xl break-words sm:text-3xl">{qr.name}</h1>
          <p className="text-gray-600">
            {QR_TYPES[qr.type]?.label ?? qr.type}, made on{" "}
            {qr.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </div>
      {!qr.active && (
        <p className="rounded-2xl bg-amber-50 px-5 py-4 font-bold text-amber-900">
          This code is switched off. People who scan it see a “paused” message.
        </p>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="card p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${image}?size=512`} alt={`QR code for ${qr.name}`} className="mx-auto h-52 w-52" />
          <Link href={`/print/codes?id=${qr.id}`} className="btn mt-4 w-full">
            <Printer className="h-5 w-5" /> Print a sign
          </Link>
          <p className="mb-1 mt-6 font-bold">Or download it</p>
          <ul className="-mx-2">
            {downloads.map((d) => (
              <li key={d.label}>
                <a href={d.href} className="flex items-center gap-3 rounded-xl p-2 hover:bg-mint">
                  <Download className="h-5 w-5 shrink-0 text-brand-600" />
                  <span>
                    <span className="block font-bold leading-tight">{d.label}</span>
                    <span className="text-sm text-gray-600">{d.note}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 lg:col-span-2">
          {qr.isDynamic && (
            <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
              <p className="min-w-0">
                <span className="block text-gray-600">Link you can share</span>
                <span className="font-bold break-all">{shortUrl.replace(/^https?:\/\//, "")}</span>
              </p>
              <CopyButton text={shortUrl} />
            </div>
          )}
          {qr.isDynamic ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Stat label="All scans">{stats.totalScans}</Stat>
                <Stat label="Scans today">{stats.scansToday}</Stat>
              </div>
              <div className="card p-5 sm:p-6">
                <h2 className="mb-2 text-xl font-bold">Scans in the last 30 days</h2>
                <Chart option={lineOption} className="h-52 w-full" />
              </div>
            </>
          ) : (
            <p className="card p-6 text-gray-600">
              This kind of code works without us, even with no internet. That is also why scans can&apos;t be counted.
            </p>
          )}
        </div>
      </div>

      <QrActions
        qr={{
          id: qr.id,
          name: qr.name,
          type: qr.type,
          payload: qr.payload,
          active: qr.active,
          isDynamic: qr.isDynamic,
          shape: qr.shape,
          label: qr.label,
          redirectRules: qr.redirectRules ?? null,
        }}
      />

      {qr.type === "feedback" && (
        <FeedbackList entries={feedbackEntries} empty="Nothing yet. Put this code where people finish their visit." />
      )}

      {qr.isDynamic && stats.recent.length > 0 && (
        <div className="card p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Latest scans</h2>
            <a href={`/api/scans/export?id=${qr.id}`} className="link">
              Download the full list
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-600">
                  <th className="py-2 pr-6 font-bold">When</th>
                  <th className="py-2 pr-6 font-bold">With</th>
                  <th className="py-2 font-bold">Where</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.recent.map((s) => (
                  <tr key={s.id}>
                    <td className="whitespace-nowrap py-3 pr-6">
                      <LocalTime iso={s.ts.toISOString()} />
                    </td>
                    <td className="whitespace-nowrap py-3 pr-6">{[s.os, s.browser].filter(Boolean).join(", ") || "Unknown"}</td>
                    <td className="py-3">{[s.city, s.country].filter(Boolean).join(", ") || "Unknown"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

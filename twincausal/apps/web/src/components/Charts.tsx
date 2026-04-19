"use client";

import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type BarDatum = {
  name: string;
  value: number;
  secondary?: number;
};

type DeltaDatum = {
  name: string;
  delta: number;
};

type TrendDatum = {
  name: string;
  baseline: number;
  simulated: number;
};

type RoundDatum = {
  round: string;
  meanAuc: number;
  privacyNoise: number;
};

const axisColor = "#68806f";
const gridColor = "#dce7df";

function useChartReady() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function percent(value: number) {
  return `${Math.round(value * 100)}%`;
}

export function MetricBarChart({
  data,
  valueLabel = "Value",
}: {
  data: BarDatum[];
  valueLabel?: string;
}) {
  const ready = useChartReady();

  if (!ready || !data.length) {
    return <EmptyChart />;
  }

  return (
    <div className="h-72 min-w-0 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
          <CartesianGrid stroke={gridColor} strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 700 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 700 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(216, 243, 106, 0.15)" }}
            contentStyle={{
              border: "1px solid #dce7df",
              borderRadius: "16px",
              boxShadow: "0 12px 30px rgba(23, 63, 42, 0.12)",
            }}
          />
          <Bar
            dataKey="value"
            name={valueLabel}
            fill="#173f2a"
            radius={[12, 12, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HorizontalRiskBars({ data }: { data: BarDatum[] }) {
  return (
    <div className="grid gap-3">
      {data.map((item) => (
        <div key={item.name} className="rounded-2xl bg-[#f8fbf8] p-4">
          <div className="flex items-center justify-between gap-4">
            <p className="font-black text-[#173f2a]">{item.name}</p>
            <p className="text-xl font-black text-[#173f2a]">
              {percent(item.value)}
            </p>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#dce7df]">
            <div
              className="h-full rounded-full bg-[#d8f36a]"
              style={{ width: `${Math.max(item.value * 100, 3)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DeltaBarChart({ data }: { data: DeltaDatum[] }) {
  const ready = useChartReady();

  if (!ready || !data.length) {
    return <EmptyChart />;
  }

  return (
    <div className="h-72 min-w-0 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
          <CartesianGrid stroke={gridColor} strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 700 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={(value) => `${Number(value * 100).toFixed(1)}%`}
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 700 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            formatter={(value) => `${(Number(value) * 100).toFixed(2)}%`}
            contentStyle={{
              border: "1px solid #dce7df",
              borderRadius: "16px",
              boxShadow: "0 12px 30px rgba(23, 63, 42, 0.12)",
            }}
          />
          <Bar dataKey="delta" name="Risk delta" radius={[12, 12, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={entry.delta <= 0 ? "#d8f36a" : "#d9896a"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BaselineSimulationChart({ data }: { data: TrendDatum[] }) {
  const ready = useChartReady();

  if (!ready || !data.length) {
    return <EmptyChart />;
  }

  return (
    <div className="h-72 min-w-0 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
          <CartesianGrid stroke={gridColor} strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 700 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={(value) => `${Number(value * 100).toFixed(0)}%`}
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 700 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            formatter={(value) => `${(Number(value) * 100).toFixed(1)}%`}
            contentStyle={{
              border: "1px solid #dce7df",
              borderRadius: "16px",
              boxShadow: "0 12px 30px rgba(23, 63, 42, 0.12)",
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="baseline"
            stroke="#173f2a"
            strokeWidth={3}
            dot={{ r: 4 }}
            name="Baseline"
          />
          <Line
            type="monotone"
            dataKey="simulated"
            stroke="#d9896a"
            strokeWidth={3}
            dot={{ r: 4 }}
            name="Simulated"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FederatedRoundChart({ data }: { data: RoundDatum[] }) {
  const ready = useChartReady();

  if (!ready || !data.length) {
    return <EmptyChart />;
  }

  return (
    <div className="h-72 min-w-0 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
          <CartesianGrid stroke={gridColor} strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="round"
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 700 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            yAxisId="left"
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 700 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 700 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              border: "1px solid #dce7df",
              borderRadius: "16px",
              boxShadow: "0 12px 30px rgba(23, 63, 42, 0.12)",
            }}
          />
          <Legend />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="meanAuc"
            stroke="#173f2a"
            strokeWidth={3}
            dot={{ r: 4 }}
            name="Mean AUC"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="privacyNoise"
            stroke="#d9896a"
            strokeWidth={3}
            dot={{ r: 4 }}
            name="Privacy noise"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="grid h-72 place-items-center rounded-2xl border border-dashed border-[#c8d8ce] bg-[#f8fbf8] text-center">
      <p className="max-w-xs text-sm font-bold leading-6 text-[#68806f]">
        Chart data will appear here after the backend artifacts are available.
      </p>
    </div>
  );
}

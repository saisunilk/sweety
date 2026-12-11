import { useState } from "react";
import type { Reading } from "../types";
import {
  SLOT_LABELS,
  formatDisplayDate,
  getGlucoseStatus,
} from "../utils/glucose";

interface GlucoseTrendChartProps {
  readings: Reading[];
  title?: string;
  subtitle?: string;
}

export function GlucoseTrendChart({
  readings,
  title = "Glucose Trend",
  subtitle = "Target range: 70 – 140 mg/dL",
}: GlucoseTrendChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (readings.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="mb-2">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
        <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 text-sm text-slate-500">
          Log readings to visualize your blood glucose trend.
        </div>
      </div>
    );
  }

  const width = 760;
  const height = 260;
  const padLeft = 48;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 38;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const values = readings.map((r) => r.value);
  const minVal = Math.min(50, ...values);
  const maxVal = Math.max(180, ...values);
  const yMin = Math.max(30, Math.floor((minVal - 10) / 10) * 10);
  const yMax = Math.min(620, Math.ceil((maxVal + 10) / 10) * 10);
  const yRange = Math.max(20, yMax - yMin);

  const getX = (index: number) => {
    if (readings.length === 1) {
      return padLeft + plotWidth / 2;
    }
    return padLeft + (index / (readings.length - 1)) * plotWidth;
  };

  const getY = (value: number) => {
    return padTop + ((yMax - value) / yRange) * plotHeight;
  };

  const points = readings.map((reading, index) => ({
    x: getX(index),
    y: getY(reading.value),
    reading,
  }));

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPoints = `${points[0].x},${padTop + plotHeight} ${polylinePoints} ${
    points[points.length - 1].x
  },${padTop + plotHeight}`;

  const targetTop = Math.max(padTop, Math.min(padTop + plotHeight, getY(140)));
  const targetBottom = Math.max(padTop, Math.min(padTop + plotHeight, getY(70)));
  const targetHeight = Math.max(0, targetBottom - targetTop);

  const yTicks = 4;
  const gridValues = Array.from({ length: yTicks + 1 }, (_, i) =>
    Math.round(yMin + (i / yTicks) * yRange)
  );

  const activePoint =
    selectedIndex !== null && points[selectedIndex]
      ? points[selectedIndex]
      : points[points.length - 1];
  const activeStatus = getGlucoseStatus(activePoint.reading.value);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-1.5 text-xs">
          <span className="font-medium text-slate-600">
            {formatDisplayDate(activePoint.reading.date)} ·{" "}
            {SLOT_LABELS[activePoint.reading.slot]}
          </span>
          <span className="font-semibold text-slate-900">
            {activePoint.reading.value} mg/dL
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${activeStatus.badgeClass}`}
          >
            {activeStatus.label}
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-60 w-full min-w-[480px]"
          role="img"
          aria-label="Blood glucose trend chart"
        >
          {/* Target range band (70-140 mg/dL) */}
          {targetHeight > 0 && (
            <rect
              x={padLeft}
              y={targetTop}
              width={plotWidth}
              height={targetHeight}
              fill="#14b8a6"
              fillOpacity={0.08}
            />
          )}

          {/* Horizontal grid lines */}
          {gridValues.map((val) => {
            const y = getY(val);
            return (
              <g key={val}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[11px]"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Area fill under line */}
          {points.length > 1 && (
            <polygon points={areaPoints} fill="#0d9488" fillOpacity={0.08} />
          )}

          {/* Trend line */}
          {points.length > 1 && (
            <polyline
              fill="none"
              stroke="#0d9488"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          )}

          {/* Data points */}
          {points.map((point, index) => {
            const isSelected = activePoint === point;
            return (
              <g
                key={point.reading.id}
                className="cursor-pointer"
                onMouseEnter={() => setSelectedIndex(index)}
                onClick={() => setSelectedIndex(index)}
              >
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isSelected ? 6 : 4}
                  fill={isSelected ? "#0f766e" : "#ffffff"}
                  stroke="#0d9488"
                  strokeWidth="2.5"
                />
              </g>
            );
          })}

          {/* X-axis start/mid/end labels */}
          <text
            x={points[0].x}
            y={height - 10}
            textAnchor={points.length === 1 ? "middle" : "start"}
            className="fill-slate-400 text-[11px]"
          >
            {formatDisplayDate(points[0].reading.date)}
          </text>
          {points.length > 2 && (
            <text
              x={points[Math.floor(points.length / 2)].x}
              y={height - 10}
              textAnchor="middle"
              className="fill-slate-400 text-[11px]"
            >
              {formatDisplayDate(
                points[Math.floor(points.length / 2)].reading.date
              )}
            </text>
          )}
          {points.length > 1 && (
            <text
              x={points[points.length - 1].x}
              y={height - 10}
              textAnchor="end"
              className="fill-slate-400 text-[11px]"
            >
              {formatDisplayDate(points[points.length - 1].reading.date)}
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}

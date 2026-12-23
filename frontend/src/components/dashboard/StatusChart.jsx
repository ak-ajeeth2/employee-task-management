
import { memo, useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";

import {
  FaChartBar,
  FaClipboardList,
} from "react-icons/fa";

// ==========================================
// Status Colours
// ==========================================

const STATUS_COLORS = {
  Pending: "#f59e0b",
  "In Progress": "#6366f1",
  Completed: "#22c55e",
  "On Hold": "#94a3b8",
};

// ==========================================
// Custom Chart Tooltip
// ==========================================

function CustomTooltip({
  active,
  payload,
  total,
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0].payload;

  const value = Number(item.value) || 0;

  const color =
    STATUS_COLORS[item.name] || "#94a3b8";

  const percentage =
    total > 0
      ? (value / total) * 100
      : 0;

  return (
    <div
      className="dashboard-modern-tooltip"
      style={{
        "--tooltip-accent": color,
      }}
    >
      {/* Tooltip Header */}
      <div className="modern-tooltip-header">

        <span
          className="modern-tooltip-dot"
          aria-hidden="true"
        />

        <span className="modern-tooltip-title">
          {item.name}
        </span>

      </div>

      {/* Task Count */}
      <div className="modern-tooltip-value-row">

        <strong className="modern-tooltip-value">
          {value}
        </strong>

        <span className="modern-tooltip-unit">
          {value === 1 ? "Task" : "Tasks"}
        </span>

      </div>

      {/* Progress Bar */}
      <div className="modern-tooltip-progress">

        <div
          className="modern-tooltip-progress-fill"
          style={{
            width: `${Math.min(
              100,
              Math.max(0, percentage)
            )}%`,
          }}
        />

      </div>

      {/* Percentage */}
      <div className="modern-tooltip-footer">

        <span>Distribution</span>

        <strong>
          {percentage.toFixed(1)}%
        </strong>

      </div>
    </div>
  );
}

// ==========================================
// Status Chart
// ==========================================

function StatusChart({ data = [] }) {
  const [activeIndex, setActiveIndex] =
    useState(null);

  const [reduceMotion, setReduceMotion] =
    useState(false);

  const chartData = Array.isArray(data)
    ? data
    : [];

  const total = chartData.reduce(
    (sum, item) =>
      sum + (Number(item.value) || 0),
    0
  );

  const hasTasks = chartData.some(
    (item) => Number(item.value) > 0
  );

  // Respect reduced-motion preferences
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const handleChange = () => {
      setReduceMotion(mediaQuery.matches);
    };

    handleChange();

    mediaQuery.addEventListener(
      "change",
      handleChange
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleChange
      );
    };
  }, []);

  return (
    <section
      className="chart-card status-chart-card"
      aria-label="Tasks by status"
    >
      {/* Chart Header */}
      <div className="dashboard-chart-header">

        <div className="dashboard-chart-heading">

          <h3>Task Overview</h3>

          <p>
            Task distribution by current status
          </p>

        </div>

        <div
          className="dashboard-chart-icon"
          aria-hidden="true"
        >
          <FaChartBar />
        </div>

      </div>

      {/* Chart Content */}
      {hasTasks ? (
        <div className="dashboard-chart-body">

          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
          >
            <BarChart
              data={chartData}
              accessibilityLayer={true}
              margin={{
                top: 30,
                right: 12,
                left: 0,
                bottom: 10,
              }}
              barCategoryGap="25%"
              onMouseLeave={() =>
                setActiveIndex(null)
              }
            >
              <CartesianGrid
                stroke="#e2e8f0"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
                tickMargin={12}
                interval={0}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                width={32}
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
              />

              {/* Modern Tooltip */}
              <Tooltip
                content={
                  <CustomTooltip total={total} />
                }
                cursor={false}
                shared={false}
                offset={16}
                isAnimationActive={!reduceMotion}
                animationDuration={200}
                animationEasing="ease-out"
                allowEscapeViewBox={{
                  x: false,
                  y: false,
                }}
                wrapperStyle={{
                  zIndex: 20,
                  outline: "none",
                  pointerEvents: "none",
                }}
              />

              {/* Status Bars */}
              <Bar
                dataKey="value"
                maxBarSize={48}
                radius={[8, 8, 0, 0]}
                isAnimationActive={!reduceMotion}
                animationDuration={700}
                animationEasing="ease-out"
                onMouseEnter={(_, index) =>
                  setActiveIndex(index)
                }
                onMouseLeave={() =>
                  setActiveIndex(null)
                }
              >
                {chartData.map((entry, index) => (
              <Cell
                    key={`${entry.name}-${index}`}
                fill={
                      STATUS_COLORS[entry.name] ||
                      "#94a3b8"
                }
                    fillOpacity={
                      activeIndex === null ||
                      activeIndex === index
                        ? 1
                        : 0.45
                    }
                    className="dashboard-status-bar"
              />
            ))}

                <LabelList
                  dataKey="value"
                  position="top"
                  offset={9}
                  fill="#475569"
                  fontSize={12}
                  fontWeight={600}
                />

          </Bar>
            </BarChart>
        </ResponsiveContainer>
    </div>
      ) : (

        /* Empty State */
        <div className="dashboard-chart-empty">

          <FaClipboardList aria-hidden="true" />

          <h4>No tasks available</h4>

          <p>
            Task statistics will appear here
            when tasks are available.
          </p>

        </div>
      )}

      {/* Status Summary */}
      {chartData.length > 0 && (
        <div className="dashboard-status-summary">

          {chartData.map((item, index) => (
            <div
              className="dashboard-status-item"
              key={`${item.name}-${index}`}
            >
              <strong>
                {item.value ?? 0}
              </strong>

              <div className="dashboard-status-label">

                <span
                  className="chart-status-dot"
                  aria-hidden="true"
                  style={{
                    backgroundColor:
                      STATUS_COLORS[item.name] ||
                      "#94a3b8",
                  }}
                />

                <span>{item.name}</span>

              </div>
            </div>
          ))}

        </div>
      )}
    </section>
  );
}

export default memo(StatusChart);

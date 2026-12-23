
import {
  memo,
  useEffect,
  useState,
} from "react";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

import {
  FaChartPie,
  FaClipboardList,
} from "react-icons/fa";

// ==========================================
// Priority Colours
// ==========================================

const PRIORITY_COLORS = {
  Critical: "#9333ea",
  High: "#ef4444",
  Medium: "#f59e0b",
  Low: "#22c55e",
};

const PRIORITY_ORDER = [
  "Critical",
  "High",
  "Medium",
  "Low",
];

// ==========================================
// Modern Priority Tooltip
// ==========================================

function PriorityTooltip({ item }) {
  if (!item) {
    return null;
  }

  const color =
    PRIORITY_COLORS[item.name] || "#94a3b8";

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
          {item.name} Priority
        </span>

      </div>

      {/* Task Count */}
      <div className="modern-tooltip-value-row">

        <strong className="modern-tooltip-value">
          {item.value}
        </strong>

        <span className="modern-tooltip-unit">
          {item.value === 1 ? "Task" : "Tasks"}
        </span>

      </div>

      {/* Progress Bar */}
      <div className="modern-tooltip-progress">

        <div
          className="modern-tooltip-progress-fill"
          style={{
            width: `${item.percentage}%`,
          }}
        />

      </div>

      {/* Percentage */}
      <div className="modern-tooltip-footer">

        <span>Distribution</span>

        <strong>
          {item.percentage.toFixed(1)}%
        </strong>

      </div>
            </div>
        );
    }

// ==========================================
// Priority Chart
// ==========================================

function PriorityChart({ data = [] }) {
  const [activePriority, setActivePriority] =
    useState(null);

  const [reduceMotion, setReduceMotion] =
    useState(false);

  const sourceData = Array.isArray(data)
    ? data
    : [];

  // Maintain consistent priority order
  const priorityData = PRIORITY_ORDER.map(
    (name) => {
    const item = sourceData.find(
      (entry) => entry.name === name
    );

    return {
      name,
        value: Math.max(
          0,
          Number(item?.value) || 0
        ),
    };
    }
  );

  // Calculate total tasks
  const totalTasks = priorityData.reduce(
    (total, item) => total + item.value,
    0
  );

  // Calculate percentages
  const chartData = priorityData.map((item) => ({
    ...item,

    percentage:
      totalTasks > 0
        ? (item.value / totalTasks) * 100
        : 0,
  }));

  // Avoid rendering empty chart segments
  const pieData = chartData.filter(
    (item) => item.value > 0
  );

  const activeItem = chartData.find(
    (item) => item.name === activePriority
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
      className="chart-card priority-chart-card"
      aria-label="Tasks by priority"
      onMouseLeave={() =>
        setActivePriority(null)
      }
    >
      {/* Chart Header */}
      <div className="dashboard-chart-header">

        <div className="dashboard-chart-heading">

          <h3>Task Priority</h3>

          <p>
            Task distribution by priority level
          </p>

        </div>

        <div
          className="dashboard-chart-icon"
          aria-hidden="true"
        >
          <FaChartPie />
        </div>

      </div>

      {/* Doughnut Chart */}
      {totalTasks > 0 ? (
        <div className="priority-chart-visual">

        <div className="priority-chart-body">

          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
          >
            <PieChart accessibilityLayer={true}>

              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="58%"
                outerRadius="82%"
                paddingAngle={
                  pieData.length > 1 ? 4 : 0
                }
                cornerRadius={6}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                  isAnimationActive={!reduceMotion}
                animationDuration={750}
                animationEasing="ease-out"
                  onMouseEnter={(_, index) =>
                    setActivePriority(
                      pieData[index]?.name || null
                    )
                  }
                  onMouseLeave={() =>
                    setActivePriority(null)
                  }
              >
                {pieData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={
                      PRIORITY_COLORS[entry.name]
                    }
                      fillOpacity={
                        !activePriority ||
                        activePriority === entry.name
                          ? 1
                          : 0.4
                      }
                      className={`dashboard-priority-segment ${
                        activePriority === entry.name
                          ? "active"
                          : ""
                      }`}
                  />
                    ))}
                </Pie> 

            </PieChart>
            </ResponsiveContainer>

          {/* Centre Label */}
          <div className="priority-chart-center">

            <strong>{totalTasks}</strong>

            <span>Total Tasks</span>

            </div>

          </div>

          {/* Dedicated Tooltip Area */}
          <div className="priority-tooltip-area">

            {activeItem ? (
              <PriorityTooltip item={activeItem} />
            ) : (
              <div className="priority-tooltip-placeholder">

                <FaChartPie aria-hidden="true" />

                <span>Priority insights</span>

                <p>
                   Hover over a segment or select a priority
                   below to view task distribution.
                </p>

              </div>
            )}

          </div>

        </div>
      ) : (

        /* Empty State */
        <div className="dashboard-chart-empty">

          <FaClipboardList aria-hidden="true" />

          <h4>No tasks available</h4>

          <p>
            Priority statistics will appear here
            when tasks are available.
          </p>

        </div>
      )}

      {/* Interactive Priority Legend */}

      <div className="priority-legend">
        {chartData.map((item) => (
          <button
            type="button"
            className={`priority-legend-item priority-legend-interactive ${
              activePriority === item.name
                ? "active"
                : ""
            }`}
            key={item.name}
            onMouseEnter={() =>
              setActivePriority(item.name)
            }
            onMouseLeave={() =>
              setActivePriority(null)
            }
            onFocus={() =>
              setActivePriority(item.name)
            }
            onBlur={() =>
              setActivePriority(null)
            }
            onClick={() =>
              setActivePriority(item.name)
            }
            aria-label={`${item.name} priority, ${
              item.value
            } tasks, ${item.percentage.toFixed(1)} percent`}
            style={{
              "--priority-accent":
                PRIORITY_COLORS[item.name],
            }}
          >
            <span className="priority-legend-label">
              <span
                className="chart-status-dot"
                aria-hidden="true"
                style={{
                  backgroundColor:
                    PRIORITY_COLORS[item.name],
                }}
              />

              <span>{item.name}</span>
            </span>

            <span
              className="priority-legend-track"
              aria-hidden="true"
            >
              <span
                className="priority-legend-fill"
                style={{
                  width: `${item.percentage}%`,
                  backgroundColor:
                    PRIORITY_COLORS[item.name],
                }}
              />
            </span>

            <strong className="priority-legend-count">
              {item.value}
            </strong>

            <span className="priority-legend-percentage">
              {item.percentage.toFixed(1)}%
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default memo(PriorityChart);

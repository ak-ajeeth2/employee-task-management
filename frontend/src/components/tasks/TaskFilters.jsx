
import { useId } from "react";

import {
  FaSearch,
  FaUsers,
  FaTasks,
  FaFlag,
  FaCalendarAlt,
  FaSortAmountDown,
  FaChevronDown,
  FaUndo,
  FaTimes,
  FaFilter,
} from "react-icons/fa";

function TaskFilters({
  filters,
  employees = [],
  showEmployeeFilter = false,
  onChange,
  onClear,
}) {
  const filterId = useId();

  // Update individual filter
  const updateFilter = (name, value) => {
    onChange((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    updateFilter(name, value);
  };

  // Count active search and filter options
  const activeFilterCount = [
    filters.search,
    showEmployeeFilter
      ? filters.assignedTo
      : "",
    filters.status,
    filters.priority,
  ].filter(Boolean).length;

  // Check whether sorting has changed
  const hasCustomSort =
    filters.sortBy !== "dueDate" ||
    filters.sortOrder !== "asc";

  const canClear =
    activeFilterCount > 0 || hasCustomSort;

  return (
    <div className="task-filters">

      {/* Filter Header */}
      <div className="task-filter-header">
        <div className="task-filter-heading">
          <FaFilter aria-hidden="true" />

          <h3>Search &amp; Filters</h3>

          {activeFilterCount > 0 && (
            <span className="task-active-filter-count">
              {activeFilterCount} Active
            </span>
          )}
        </div>

        <button
          type="button"
          className="task-clear-filters-btn"
          onClick={onClear}
          disabled={!canClear}
        >
          <FaUndo aria-hidden="true" />

          <span>Clear Filters</span>
        </button>
      </div>

      {/* Search Field */}
      <div className="task-filter-search">
        <label
          className="task-filter-label"
          htmlFor={`${filterId}-search`}
        >
          Search Tasks
      </label>

        <div className="task-search-wrapper">
          <FaSearch
            className="task-search-icon"
            aria-hidden="true"
          />

      <input
            id={`${filterId}-search`}
            className="task-search-input"
        type="search"
        name="search"
            placeholder="Search by task title..."
            value={filters.search || ""}
        onChange={handleChange}
      />

          {filters.search && (
            <button
              type="button"
              className="task-search-clear"
              aria-label="Clear task search"
              onClick={() =>
                updateFilter("search", "")
              }
            >
              <FaTimes aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Dropdown Filters */}
      <div className="task-filter-grid">

        {/* Employee Filter */}
      {showEmployeeFilter && (
          <div className="task-filter-field">
            <label
              className="task-filter-label"
              htmlFor={`${filterId}-employee`}
            >
              Assigned To
            </label>

            <div className="task-select-wrapper">
              <FaUsers
                className="task-filter-icon"
                aria-hidden="true"
              />

        <select
                id={`${filterId}-employee`}
                className="task-filter-select"
          name="assignedTo"
                value={filters.assignedTo || ""}
          onChange={handleChange}
        >
                <option value="">
                  All Employees
                </option>

          {employees.map((employee) => (
                  <option
                    key={employee._id}
                    value={employee._id}
                  >
              {employee.name}
            </option>
          ))}
        </select>

              <FaChevronDown
                className="task-select-chevron"
                aria-hidden="true"
              />
            </div>
          </div>
        )}

        {/* Status Filter */}
        <div className="task-filter-field">
          <label
            className="task-filter-label"
            htmlFor={`${filterId}-status`}
          >
            Status
      </label>

          <div className="task-select-wrapper">
            <FaTasks
              className="task-filter-icon"
              aria-hidden="true"
            />

      <select
              id={`${filterId}-status`}
              className="task-filter-select"
        name="status"
              value={filters.status || ""}
        onChange={handleChange}
      >
        <option value="">All Statuses</option>
        <option value="pending">Pending</option>

              <option value="in-progress">
                In Progress
              </option>

              <option value="completed">
                Completed
              </option>

              <option value="on-hold">
                On Hold
              </option>
      </select>

            <FaChevronDown
              className="task-select-chevron"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Priority Filter */}
        <div className="task-filter-field">
          <label
            className="task-filter-label"
            htmlFor={`${filterId}-priority`}
          >
            Priority
      </label>

          <div className="task-select-wrapper">
            <FaFlag
              className="task-filter-icon"
              aria-hidden="true"
            />

      <select
              id={`${filterId}-priority`}
              className="task-filter-select"
        name="priority"
              value={filters.priority || ""}
        onChange={handleChange}
      >
        <option value="">All Priorities</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="critical">Critical</option>
      </select>

            <FaChevronDown
              className="task-select-chevron"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Sort Field */}
        <div className="task-filter-field">
          <label
            className="task-filter-label"
            htmlFor={`${filterId}-sort-field`}
          >
            Sort By
      </label>

          <div className="task-select-wrapper">
            <FaCalendarAlt
              className="task-filter-icon"
              aria-hidden="true"
            />

      <select
              id={`${filterId}-sort-field`}
              className="task-filter-select"
        name="sortBy"
        value={filters.sortBy}
        onChange={handleChange}
      >
              <option value="dueDate">
                Due Date
              </option>

              <option value="createdAt">
                Creation Date
              </option>
      </select>

            <FaChevronDown
              className="task-select-chevron"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Sort Direction */}
        <div className="task-filter-field">
          <label
            className="task-filter-label"
            htmlFor={`${filterId}-sort-order`}
          >
            Sort Order
      </label>

          <div className="task-select-wrapper">
            <FaSortAmountDown
              className="task-filter-icon"
              aria-hidden="true"
            />

      <select
              id={`${filterId}-sort-order`}
              className="task-filter-select"
        name="sortOrder"
        value={filters.sortOrder}
        onChange={handleChange}
      >
              <option value="asc">
                Oldest / Earliest
              </option>

              <option value="desc">
                Newest / Latest
              </option>
      </select>

            <FaChevronDown
              className="task-select-chevron"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskFilters;

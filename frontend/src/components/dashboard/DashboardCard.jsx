import React from 'react'

function DashboardCard({title, value, color, icon}) {
  return (
    <div
      className="dashboard-card"
      style={{
        borderLeft: `6px solid ${color}`,
      }}
    >
      <div className="card-top">
        <div>
          <h4>{title}</h4>
          <h2>{value ?? 0}</h2>
        </div>

        <div aria-hidden="true" className="card-icon" style={{ color }}>
          {icon}
        </div>
      </div>

    </div>
    
  );
}

export default DashboardCard;
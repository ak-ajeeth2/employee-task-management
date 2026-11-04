import React from 'react';
import {BarChart, Bar,XAxis,YAxis,CartesianGrid,Tooltip,ResponsiveContainer, Cell} from "recharts";

function StatusChart({data}) {
  return (
    <div className='chart-card'>
        <h3>Tasks by Status</h3>

        <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data}  margin={{
        top: 15,
        right: 20,
        left: 0,
        bottom: 5
    }}>
                <CartesianGrid  stroke="#e5e7eb"
    vertical={false}/>
                <XAxis dataKey="name" tick={{ fontSize: 13 }}
    axisLine={false}
    tickLine={false}/> 
                <YAxis allowDecimals={false}/>
                <Tooltip formatter={(value) => [`${value} Tasks`, "Count"]}/> 
               <Bar dataKey="value" barSize={45}
  radius={[8, 8, 0, 0]}>
            {data?.map((entry, index) => (
              <Cell
                key={index}
                fill={
                  entry.name === "Pending"
                    ? "#f59e0b"
                    : entry.name === "In Progress"
                    ? "#3b82f6"
                    : "#22c55e"
                }
              />
            ))}
          </Bar>
            </BarChart>
        </ResponsiveContainer>
    </div>
  )
}

export default StatusChart;
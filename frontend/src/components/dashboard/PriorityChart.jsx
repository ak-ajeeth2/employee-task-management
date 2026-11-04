import { PieChart, Pie,Cell, Legend, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

function PriorityChart({data}){ 
    const hasData = data?.some(item => item.value > 0);

    if (!hasData) {
        return (
            <div className="chart-card">
                <h3>Tasks by Priority</h3>
                <p>No data available.</p>
            </div>
        );
    }
    return(
        <div className="chart-card">
            <h3>Tasks by Priority</h3>
            <ResponsiveContainer width="100%" height={260}>
            <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" outerRadius={80} innerRadius={35} paddingAngle={3} cornerRadius={5}
                label={({ name, value }) => `${name}: ${value}`}
                isAnimationActive={true} animationDuration={1000}>
                    {data.map((entry,index)=>(
                        <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie> 
                <Tooltip formatter={(value, name) => [`${value} Tasks`,name]}/>
                <Legend verticalAlign="bottom" height={36} iconType="circle"/>
            </PieChart>
            </ResponsiveContainer>
        </div>
    )

}

export default PriorityChart;
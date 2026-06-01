import {
    PieChart, Pie, Cell, Tooltip,
    Legend, ResponsiveContainer,
} from 'recharts';

const RADIAN = Math.PI / 180;

const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.05) return null; // skip tiny slices
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12}>
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
};

const ExpensePieChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
                No expense data for this month
            </div>
        );
    }

    const chartData = data.map((d) => ({
        name: d.category_name,
        value: parseFloat(d.total),
        color: d.color,
    }));

    return (
        <ResponsiveContainer width="100%" height={280}>
            <PieChart>
                <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={CustomLabel}
                    outerRadius={110}
                    dataKey="value"
                >
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                </Pie>
                <Tooltip
                    formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Amount']}
                />
                <Legend
                    formatter={(value) => (
                        <span className="text-xs text-gray-600">{value}</span>
                    )}
                />
            </PieChart>
        </ResponsiveContainer>
    );
};

export default ExpensePieChart;
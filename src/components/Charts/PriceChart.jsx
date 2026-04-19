// src/components/Charts/PriceChart.jsx
import React, { useMemo } from 'react';
import { LineChart, Line, ResponsiveContainer, Tooltip, YAxis } from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-900 border border-white/10 rounded-lg px-2 py-1">
        <span className="text-white font-mono text-xs">₹{payload[0].value}</span>
      </div>
    );
  }
  return null;
};

export default function PriceChart({ data }) {
  const chartData = useMemo(() =>
    (data || []).map((price, i) => ({ i, price })),
    [data]
  );

  const min = Math.min(...(data || [0]));
  const max = Math.max(...(data || [0]));
  const isUp = data?.length > 1 && data[data.length - 1] > data[0];

  return (
    <div className="h-16 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 2, right: 2, left: -20, bottom: 2 }}>
          <YAxis domain={[min * 0.98, max * 1.02]} hide />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="price"
            stroke={isUp ? '#f43f5e' : '#10b981'}
            strokeWidth={2}
            dot={false}
            animationDuration={300}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

'use client';

import React from 'react';
import {
  LineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceArea,
  ReferenceLine,
} from 'recharts';
import { ChartDataPoint } from '@/types';

interface GlucoseChartProps {
  data: ChartDataPoint[];
  height?: number;
}

const CustomTooltip: React.FC<{ active?: boolean; payload?: Array<{ value: number; color: string; name: string }>; label?: string }> = ({
  active,
  payload,
  label,
}) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div
      style={{
        background: 'rgba(15, 15, 26, 0.95)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '16px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        backdropFilter: 'blur(10px)',
        minWidth: '200px',
      }}
    >
      <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>{label}</div>
      {payload.map((entry, index) => (
        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <div
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: entry.color,
              boxShadow: `0 0 8px ${entry.color}`,
            }}
          />
          <span style={{ color: '#fff', fontWeight: 500 }}>{entry.name}</span>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: '16px' }}>{entry.value} mg/dL</span>
        </div>
      ))}
    </div>
  );
};

export function GlucoseChart({ data, height = 300 }: GlucoseChartProps) {
  if (!data.length) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
        No data available
      </div>
    );
  }

  const minValue = Math.max(0, Math.min(...data.map((d) => d.value)) - 20);
  const maxValue = Math.max(...data.map((d) => d.value)) + 20;

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorGlucose" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorLow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Normal range background */}
          <ReferenceArea y1={70} y2={180} fill="#22c55e" fillOpacity={0.05} />
          
          {/* High range background */}
          <ReferenceArea y1={180} y2={maxValue} fill="#ef4444" fillOpacity={0.03} />
          
          {/* Low range background */}
          <ReferenceArea y1={minValue} y2={70} fill="#3b82f6" fillOpacity={0.03} />

          {/* Target lines */}
          <ReferenceLine y={70} stroke="#22c55e" strokeDasharray="5 5" strokeWidth={1} opacity={0.5} />
          <ReferenceLine y={180} stroke="#22c55e" strokeDasharray="5 5" strokeWidth={1} opacity={0.5} />
          <ReferenceLine y={120} stroke="#22c55e" strokeDasharray="2 4" strokeWidth={1} opacity={0.3} label={{ position: 'right', fill: '#22c55e', fontSize: 10, offset: -10 }} />

          <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
          
          <XAxis
            dataKey="time"
            stroke="#666"
            fontSize={11}
            tick={{ fill: '#888' }}
            axisLine={{ stroke: '#333' }}
            tickLine={false}
            interval="preserveStartEnd"
          />
          
          <YAxis
            stroke="#666"
            fontSize={11}
            tick={{ fill: '#888' }}
            axisLine={{ stroke: '#333' }}
            tickLine={false}
            domain={[minValue, maxValue]}
            tickFormatter={(value) => `${value}`}
          />

          <Tooltip content={<CustomTooltip />} />

          <Legend
            wrapperStyle={{ paddingTop: '20px' }}
            layout="horizontal"
            align="center"
            iconSize={12}
            height={36}
          />

          {/* Manual measurements line */}
          <Line
            type="monotone"
            dataKey="value"
            name="Manual"
            stroke="#22c55e"
            strokeWidth={3}
            dot={{ r: 5, strokeWidth: 3, fill: '#fff' }}
            activeDot={{ r: 8, strokeWidth: 2 }}
            isAnimationActive={false}
            connectNulls
          >
            <Area type="monotone" dataKey="value" fill="url(#colorGlucose)" />
          </Line>

          {/* Highlight high values */}
          <Line
            type="monotone"
            data={data.map(d => d.value > 180 ? { ...d, value: d.value } : { ...d, value: null })}
            dataKey="value"
            name="High"
            stroke="#ef4444"
            strokeWidth={3}
            dot={{ r: 6, strokeWidth: 3, fill: '#fff', stroke: '#ef4444' }}
            activeDot={{ r: 10, strokeWidth: 2 }}
            isAnimationActive={false}
            connectNulls
          >
            <Area type="monotone" dataKey="value" fill="url(#colorHigh)" />
          </Line>

          {/* Highlight low values */}
          <Line
            type="monotone"
            data={data.map(d => d.value < 70 ? { ...d, value: d.value } : { ...d, value: null })}
            dataKey="value"
            name="Low"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ r: 6, strokeWidth: 3, fill: '#fff', stroke: '#3b82f6' }}
            activeDot={{ r: 10, strokeWidth: 2 }}
            isAnimationActive={false}
            connectNulls
          >
            <Area type="monotone" dataKey="value" fill="url(#colorLow)" />
          </Line>
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
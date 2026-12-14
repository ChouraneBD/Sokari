'use client';

import React from 'react';
import { GlucoseStatistics } from '@/types';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  color: string;
  bgColor: string;
  icon: React.ReactNode;
  trend?: { value: number; label: string };
}

function StatCard({ label, value, unit, color, bgColor, icon, trend }: StatCardProps) {
  return (
    <div
      style={{
        background: `linear-gradient(135deg, ${bgColor} 0%, ${bgColor}dd 100%)`,
        border: `1px solid ${color}40`,
        borderRadius: '16px',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-4px)')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
    >
      <div style={{ position: 'absolute', top: '-50%', right: '-50%', width: '200px', height: '200px', background: color, borderRadius: '50%', opacity: 0.05, filter: 'blur(60px)' }} />
      
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
        <div>
          <div style={{ fontSize: '12px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
            {label}
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px' }}>
            <span style={{ fontSize: '36px', fontWeight: '700', color: '#fff', lineHeight: 1 }}>{value}</span>
            {unit && <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', marginBottom: '4px' }}>{unit}</span>}
          </div>
          {trend && (
            <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: trend.value >= 0 ? '#22c55e' : '#ef4444',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                {trend.value >= 0 ? '▲' : '▼'} {Math.abs(trend.value)}%
              </span>
              <span style={{ fontSize: '12px', color: '#666' }}>{trend.label}</span>
            </div>
          )}
        </div>
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '14px',
            background: `rgba(255,255,255,0.1)`,
            backdropFilter: 'blur(10px)',
            border: `1px solid rgba(255,255,255,0.1)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color,
            fontSize: '24px',
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

export function StatisticsCards({ stats }: { stats: GlucoseStatistics }) {
  const cards = [
    {
      label: 'Current',
      value: stats.current.toFixed(1),
      unit: 'mg/dL',
      color: '#22c55e',
      bgColor: '#14532d',
      icon: '📍',
    },
    {
      label: 'Average',
      value: stats.average.toFixed(1),
      unit: 'mg/dL',
      color: '#3b82f6',
      bgColor: '#1e3a5f',
      icon: '📊',
    },
    {
      label: 'Minimum',
      value: stats.min.toFixed(1),
      unit: 'mg/dL',
      color: '#3b82f6',
      bgColor: '#1e3a5f',
      icon: '📉',
    },
    {
      label: 'Maximum',
      value: stats.max.toFixed(1),
      unit: 'mg/dL',
      color: '#ef4444',
      bgColor: '#7f1d1d',
      icon: '📈',
    },
    {
      label: 'In Range',
      value: stats.totalMeasurements > 0 ? Math.round((stats.inRange / stats.totalMeasurements) * 100) : 0,
      unit: '%',
      color: '#22c55e',
      bgColor: '#14532d',
      icon: '✅',
    },
    {
      label: 'Above Range',
      value: stats.aboveRange,
      color: '#ef4444',
      bgColor: '#7f1d1d',
      icon: '⬆️',
    },
    {
      label: 'Below Range',
      value: stats.belowRange,
      color: '#3b82f6',
      bgColor: '#1e3a5f',
      icon: '⬇️',
    },
    {
      label: 'Total Readings',
      value: stats.totalMeasurements,
      color: '#a855f7',
      bgColor: '#4c1d95',
      icon: '📋',
    },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
      {cards.map((card, index) => (
        <StatCard key={index} {...card} />
      ))}
    </div>
  );
}
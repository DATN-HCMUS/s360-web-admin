import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography, useTheme } from '@mui/material';
import ErrorBoundary from 'components/ErrorBoundary';

export interface SankeyStage {
  stage: string;
  count: number;
  conversionRate: number | null;
  dropOff: number;
}

interface Props {
  stages: SankeyStage[];
}

const SVG_W = 900;
const SVG_H = 380;
const NODE_W = 28;
const MAX_NODE_H = 220;
const TOP_PAD = 30;
const BOTTOM_PAD = 60; // space below nodes for drop-off labels

const THROUGH_COLOR = '#0d9488'; // teal-600
const THROUGH_FILL = 'rgba(13,148,136,0.22)';
const DROP_FILL = 'rgba(245,158,11,0.22)';
const DROP_COLOR = '#d97706';
const NODE_COLORS = [
  '#0d9488', '#0891b2', '#2563eb', '#7c3aed', '#db2777', '#059669',
];

function FunnelSankeyChartCore({ stages }: Props) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const labelColor = isDark ? '#e2e8f0' : '#1e293b';
  const subColor = isDark ? '#94a3b8' : '#64748b';

  const maxCount = stages[0]?.count ?? 1;
  const n = stages.length;
  const colW = SVG_W / n;

  // Compute geometry for each node
  const nodes = useMemo(() =>
    stages.map((s, i) => {
      const h = (s.count / maxCount) * MAX_NODE_H;
      const x = i * colW + colW / 2 - NODE_W / 2;
      const y = TOP_PAD;
      return { ...s, h, x, y, cx: i * colW + colW / 2 };
    }),
    [stages, maxCount, colW],
  );

  // Build bezier band path between two x/y ranges
  const bandPath = (
    x1: number, y1t: number, y1b: number,
    x2: number, y2t: number, y2b: number,
  ) => {
    const mx = (x1 + x2) / 2;
    return [
      `M ${x1} ${y1t}`,
      `C ${mx} ${y1t}, ${mx} ${y2t}, ${x2} ${y2t}`,
      `L ${x2} ${y2b}`,
      `C ${mx} ${y2b}, ${mx} ${y1b}, ${x1} ${y1b}`,
      'Z',
    ].join(' ');
  };

  // Drop-off path: from the "lost" portion of source node downward to the label area
  const dropPath = (
    x1: number, y1t: number, y1b: number,
    labelY: number,
  ) => {
    const xEnd = x1 + NODE_W + 8;
    const xFar = x1 + colW * 0.5;
    const dropH = y1b - y1t;
    const labelH = Math.max(dropH * 0.4, 10);
    return [
      `M ${x1} ${y1t}`,
      `C ${xEnd} ${y1t}, ${xFar} ${labelY - labelH}, ${xFar} ${labelY}`,
      `L ${xFar} ${labelY + labelH}`,
      `C ${xFar} ${labelY + labelH}, ${xEnd} ${y1b + 4}, ${x1} ${y1b}`,
      'Z',
    ].join(' ');
  };

  const chartHeight = TOP_PAD + MAX_NODE_H + BOTTOM_PAD;

  return (
    <Box sx={{ width: '100%', overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${SVG_W} ${chartHeight}`}
        style={{ width: '100%', minWidth: 560, display: 'block' }}
        aria-label={t('hr.analytics.funnel.sankeyAria', 'Biểu đồ Sankey phễu tuyển dụng')}
      >
        <defs>
          {/* Gradient for through flows */}
          {nodes.slice(0, -1).map((src, i) => (
            <linearGradient key={`grad-${i}`} id={`grad-${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={NODE_COLORS[i % NODE_COLORS.length]} stopOpacity="0.5" />
              <stop offset="100%" stopColor={NODE_COLORS[(i + 1) % NODE_COLORS.length]} stopOpacity="0.5" />
            </linearGradient>
          ))}
          {/* Drop-off gradient */}
          {nodes.slice(0, -1).map((_, i) => (
            <linearGradient key={`drop-${i}`} id={`drop-${i}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={DROP_COLOR} stopOpacity="0.35" />
              <stop offset="100%" stopColor={DROP_COLOR} stopOpacity="0.05" />
            </linearGradient>
          ))}
        </defs>

        {/* ── Through-flow bands ── */}
        {nodes.slice(0, -1).map((src, i) => {
          const tgt = nodes[i + 1];
          const x1 = src.x + NODE_W;
          const x2 = tgt.x;
          // "through" height at source = tgt.h (upper portion of src)
          return (
            <path
              key={`flow-${i}`}
              d={bandPath(
                x1, TOP_PAD, TOP_PAD + tgt.h,
                x2, TOP_PAD, TOP_PAD + tgt.h,
              )}
              fill={`url(#grad-${i})`}
            />
          );
        })}

        {/* ── Drop-off fans ── */}
        {nodes.slice(0, -1).map((src, i) => {
          const tgt = nodes[i + 1];
          const dropCount = src.count - tgt.count;
          if (dropCount <= 0) return null;
          const y_drop_top = TOP_PAD + tgt.h;
          const y_drop_bot = TOP_PAD + src.h;
          const labelY = TOP_PAD + MAX_NODE_H + 14;
          return (
            <path
              key={`drop-${i}`}
              d={dropPath(src.x + NODE_W, y_drop_top, y_drop_bot, labelY)}
              fill={`url(#drop-${i})`}
            />
          );
        })}

        {/* ── Stage nodes ── */}
        {nodes.map((node, i) => {
          const color = NODE_COLORS[i % NODE_COLORS.length];
          return (
            <g key={`node-${i}`}>
              {/* Node bar */}
              <rect
                x={node.x}
                y={TOP_PAD}
                width={NODE_W}
                height={node.h}
                rx={5}
                fill={color}
              />
              {/* Count label inside node (if tall enough) */}
              {node.h > 28 && (
                <text
                  x={node.cx}
                  y={TOP_PAD + node.h / 2 + 5}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  fill="#fff"
                >
                  {node.count}
                </text>
              )}
              {/* Count label above node (if node too short) */}
              {node.h <= 28 && (
                <text
                  x={node.cx}
                  y={TOP_PAD - 6}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  fill={color}
                >
                  {node.count}
                </text>
              )}
              {/* Stage name below node */}
              <text
                x={node.cx}
                y={TOP_PAD + MAX_NODE_H + 18}
                textAnchor="middle"
                fontSize={11.5}
                fontWeight={600}
                fill={labelColor}
              >
                {node.stage}
              </text>
              {/* Conversion rate below stage name */}
              <text
                x={node.cx}
                y={TOP_PAD + MAX_NODE_H + 34}
                textAnchor="middle"
                fontSize={10.5}
                fill={subColor}
              >
                {node.conversionRate != null
                  ? t('hr.analytics.funnel.conversionFromApplied', '{{rate}}% từ Applied', { rate: node.conversionRate.toFixed(0) })
                  : '—'}
              </text>
            </g>
          );
        })}

        {/* ── Drop-off count labels ── */}
        {nodes.slice(0, -1).map((src, i) => {
          const tgt = nodes[i + 1];
          const dropCount = src.count - tgt.count;
          if (dropCount <= 0) return null;
          const labelX = src.cx + colW * 0.25;
          const labelY = TOP_PAD + MAX_NODE_H + 18;
          return (
            <text
              key={`drop-label-${i}`}
              x={labelX}
              y={labelY}
              textAnchor="middle"
              fontSize={10}
              fill={DROP_COLOR}
              fontWeight={600}
            >
              −{dropCount}
            </text>
          );
        })}
      </svg>

      {/* Legend */}
      <Box sx={{ display: 'flex', gap: 2.5, mt: 1.5, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Box sx={{ width: 28, height: 10, borderRadius: 1, bgcolor: THROUGH_COLOR, opacity: 0.7 }} />
          <Typography variant="caption" color="text.secondary">{t('hr.analytics.funnel.legendTransition', 'Chuyển tiếp giai đoạn')}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Box sx={{ width: 28, height: 10, borderRadius: 1, bgcolor: DROP_COLOR, opacity: 0.7 }} />
          <Typography variant="caption" color="text.secondary">{t('hr.analytics.funnel.legendDropoff', 'Rời bỏ')}</Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default function FunnelSankeyChart(props: Props) {
  return (
    <ErrorBoundary>
      <FunnelSankeyChartCore {...props} />
    </ErrorBoundary>
  );
}

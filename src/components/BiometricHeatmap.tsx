import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { MicroFutureInterval } from '../types';
import { Activity, Flame, Info } from 'lucide-react';

interface BiometricHeatmapProps {
  trajectory: MicroFutureInterval[];
  baselineEntropy?: number;
}

interface HeatmapCellData {
  timeMarker: string;
  minuteOffset: number;
  metricKey: string;
  metricLabel: string;
  rawDisplay: string;
  normalizedValue: number; // 0 - 100 scale for color
  riskTier: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
}

export const BiometricHeatmap: React.FC<BiometricHeatmapProps> = ({
  trajectory,
  baselineEntropy = 50,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(600);
  const [hoveredCell, setHoveredCell] = useState<HeatmapCellData | null>(null);

  // Measure container width responsively
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const width = entries[0].contentRect.width;
      if (width > 0) {
        setContainerWidth(width);
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Process data matrix across 5-60m trajectory
  const { metrics, timeLabels, cellData } = useMemo(() => {
    const timeLabels = trajectory.map((t) => t.timeMarker);
    const metrics = [
      { key: 'hr', label: 'Heart Rate (BPM)' },
      { key: 'stress', label: 'Neuro Stress' },
      { key: 'fatigue', label: 'Cognitive Fatigue' },
      { key: 'probability', label: 'Incident Risk' },
      { key: 'entropy', label: 'Entropy Fluctuation' },
    ];

    const cellData: HeatmapCellData[] = [];

    trajectory.forEach((t, i) => {
      // 1. Heart Rate: normalize 60-160 bpm to 0-100
      const hr = t.projectedVitals?.hr ?? 75;
      const hrNorm = Math.min(100, Math.max(0, Math.round(((hr - 60) / (160 - 60)) * 100)));

      // 2. Stress Index: 0-100
      const stress = t.projectedVitals?.stress ?? 50;

      // 3. Cognitive Fatigue: 0-100
      const fatigue = t.projectedVitals?.fatigue ?? 40;

      // 4. Incident Probability: 0-100
      const prob = t.probabilityPct;

      // 5. Entropy vector fluctuation across intervals
      const intervalMultiplier = 1 + (t.minuteOffset / 60) * 0.4;
      const entropyVal = Math.min(100, Math.round((baselineEntropy * 0.6 + stress * 0.4) * (t.riskLevel === 'CRITICAL' ? 1.25 : 1)));

      const metricItems = [
        {
          key: 'hr',
          label: 'Heart Rate',
          rawDisplay: `${hr} BPM`,
          norm: hrNorm,
        },
        {
          key: 'stress',
          label: 'Neuro Stress',
          rawDisplay: `${stress}/100`,
          norm: stress,
        },
        {
          key: 'fatigue',
          label: 'Cognitive Fatigue',
          rawDisplay: `${fatigue}%`,
          norm: fatigue,
        },
        {
          key: 'probability',
          label: 'Incident Risk',
          rawDisplay: `${prob}%`,
          norm: prob,
        },
        {
          key: 'entropy',
          label: 'Entropy Fluctuation',
          rawDisplay: `${entropyVal} idx`,
          norm: entropyVal,
        },
      ];

      metricItems.forEach((m) => {
        const tier: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL' =
          m.norm >= 75 ? 'CRITICAL' : m.norm >= 55 ? 'HIGH' : m.norm >= 35 ? 'ELEVATED' : 'NOMINAL';

        cellData.push({
          timeMarker: t.timeMarker,
          minuteOffset: t.minuteOffset,
          metricKey: m.key,
          metricLabel: m.label,
          rawDisplay: m.rawDisplay,
          normalizedValue: m.norm,
          riskTier: tier,
        });
      });
    });

    return { metrics, timeLabels, cellData };
  }, [trajectory, baselineEntropy]);

  // Render D3 Heatmap SVG
  useEffect(() => {
    if (!svgRef.current || containerWidth <= 0 || cellData.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = {
      top: 25,
      right: 15,
      bottom: 25,
      left: containerWidth < 480 ? 110 : 130,
    };
    const height = 180;
    const innerWidth = Math.max(containerWidth - margin.left - margin.right, 180);
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .attr('width', containerWidth)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale (Time intervals)
    const xScale = d3
      .scaleBand()
      .domain(timeLabels)
      .range([0, innerWidth])
      .padding(0.08);

    // Y Scale (Biometric and Environmental Metrics)
    const yScale = d3
      .scaleBand()
      .domain(metrics.map((m) => m.key))
      .range([0, innerHeight])
      .padding(0.1);

    // Tactical Color Interpolator:
    // 0-30%: Deep tactical teal (#064e3b / #0284c7)
    // 31-65%: Amber alert (#d97706 / #f59e0b)
    // 66-100%: High risk crimson (#b91c1c / #f43f5e)
    const colorScale = d3
      .scaleLinear<string>()
      .domain([0, 30, 60, 85, 100])
      .range(['#042f2e', '#0369a1', '#d97706', '#dc2626', '#f43f5e']);

    // Draw Heatmap Cells
    const cells = g
      .selectAll('.heatmap-cell')
      .data(cellData)
      .enter()
      .append('g')
      .attr('class', 'heatmap-cell')
      .attr('transform', (d) => `translate(${xScale(d.timeMarker)},${yScale(d.metricKey)})`)
      .style('cursor', 'crosshair');

    // Cell rects
    cells
      .append('rect')
      .attr('width', xScale.bandwidth())
      .attr('height', yScale.bandwidth())
      .attr('rx', 4)
      .attr('ry', 4)
      .attr('fill', (d) => colorScale(d.normalizedValue))
      .attr('stroke', '#0f172a')
      .attr('stroke-width', 1.5)
      .style('opacity', 0.88)
      .on('mouseenter', function (event, d) {
        d3.select(this)
          .attr('stroke', '#38bdf8')
          .attr('stroke-width', 2)
          .style('opacity', 1);
        setHoveredCell(d);
      })
      .on('mouseleave', function () {
        d3.select(this)
          .attr('stroke', '#0f172a')
          .attr('stroke-width', 1.5)
          .style('opacity', 0.88);
        setHoveredCell(null);
      });

    // Cell Text labels (show when cell width permits)
    if (xScale.bandwidth() > 45) {
      cells
        .append('text')
        .attr('x', xScale.bandwidth() / 2)
        .attr('y', yScale.bandwidth() / 2 + 4)
        .attr('text-anchor', 'middle')
        .attr('fill', (d) => (d.normalizedValue > 70 ? '#fee2e2' : '#f8fafc'))
        .attr('font-family', 'monospace')
        .attr('font-size', containerWidth < 480 ? '9px' : '10px')
        .attr('font-weight', '600')
        .attr('pointer-events', 'none')
        .text((d) => d.rawDisplay);
    }

    // X Axis (Time intervals on top)
    const xAxis = d3.axisTop(xScale).tickSize(0);
    g.append('g')
      .attr('class', 'x-axis')
      .call(xAxis)
      .selectAll('text')
      .attr('font-family', 'monospace')
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .attr('fill', '#38bdf8')
      .attr('dy', '-6px');

    g.select('.x-axis').select('.domain').remove();

    // Y Axis (Metrics labels on left)
    const yAxis = d3
      .axisLeft(yScale)
      .tickSize(0)
      .tickFormat((key) => {
        const found = metrics.find((m) => m.key === key);
        return found ? found.label : key;
      });

    g.append('g')
      .attr('class', 'y-axis')
      .call(yAxis)
      .selectAll('text')
      .attr('font-family', 'monospace')
      .attr('font-size', containerWidth < 480 ? '10px' : '11px')
      .attr('fill', '#94a3b8')
      .attr('dx', '-8px');

    g.select('.y-axis').select('.domain').remove();
  }, [containerWidth, cellData, metrics, timeLabels]);

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 sm:p-4 mt-3 font-mono text-slate-200">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
            D3 Real-Time Biometric & Environmental Fluctuation Heatmap
          </span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300">
            5–60 MIN HORIZON
          </span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
          <span className="text-slate-500 mr-1">Intensity:</span>
          <span className="w-2.5 h-2.5 rounded-sm bg-[#042f2e] border border-slate-700" />
          <span>Nominal</span>
          <span className="w-2.5 h-2.5 rounded-sm bg-[#0369a1] border border-slate-700" />
          <span>Moderate</span>
          <span className="w-2.5 h-2.5 rounded-sm bg-[#d97706] border border-slate-700" />
          <span>Elevated</span>
          <span className="w-2.5 h-2.5 rounded-sm bg-[#dc2626] border border-slate-700" />
          <span>Critical</span>
        </div>
      </div>

      {/* SVG Container */}
      <div ref={containerRef} className="w-full relative overflow-x-auto overflow-y-hidden">
        <svg ref={svgRef} className="w-full" style={{ minWidth: '420px', height: '180px' }} />
      </div>

      {/* Interactive Tooltip Status Banner */}
      <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        {hoveredCell ? (
          <>
            <div className="flex items-center gap-2">
              <span className="text-cyan-400 font-bold">{hoveredCell.timeMarker}</span>
              <span className="text-slate-500">//</span>
              <span className="text-slate-300 font-semibold">{hoveredCell.metricLabel}:</span>
              <span className="text-white font-bold">{hoveredCell.rawDisplay}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-[11px]">Normalized Load:</span>
              <span className="font-bold text-slate-200">{hoveredCell.normalizedValue}%</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                  hoveredCell.riskTier === 'CRITICAL'
                    ? 'bg-red-950 text-red-300 border-red-500/60'
                    : hoveredCell.riskTier === 'HIGH'
                    ? 'bg-amber-950 text-amber-300 border-amber-500/60'
                    : hoveredCell.riskTier === 'ELEVATED'
                    ? 'bg-yellow-950 text-yellow-300 border-yellow-500/60'
                    : 'bg-emerald-950 text-emerald-300 border-emerald-500/60'
                }`}
              >
                {hoveredCell.riskTier}
              </span>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
            <Info className="w-3.5 h-3.5 text-cyan-500/60" />
            <span>Hover across cell coordinates to inspect biometric & entropy variances across the 5 to 60 minute intervals.</span>
          </div>
        )}
      </div>
    </div>
  );
};

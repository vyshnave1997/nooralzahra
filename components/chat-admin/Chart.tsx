'use client';

import { useEffect, useRef } from 'react';
import type { EChartsCoreOption, EChartsType } from 'echarts/core';

/** Apache ECharts, loaded only when a chart is shown (so never on the public site). */
const load = () => Promise.all([
  import('echarts/core'), import('echarts/charts'), import('echarts/components'), import('echarts/renderers'),
]).then(([core, charts, parts, renderers]) => {
  core.use([charts.BarChart, charts.LineChart, charts.PieChart, parts.GridComponent, parts.TooltipComponent, parts.AriaComponent, renderers.SVGRenderer]);
  return core;
});

/**
 * One colour per thing, in a fixed order, so a filter never repaints what is left. Checked for colour-blind
 * separation and contrast on white; NEUTRAL is for "none".
 */
export const COLORS = ['#0B8F86', '#D97F12', '#4C63C9', '#C2477A'];
export const NEUTRAL = '#93A5A8';
export const INK = '#0F3A40';
export const MUTED = '#5B7478';
export const LINE = '#E8EFEE';
export const FONT = '"Nunito Sans", system-ui, sans-serif';
export const TOOLTIP = {
  backgroundColor: '#fff', borderColor: '#D6E4E2', borderWidth: 1, padding: [10, 14], confine: true,
  textStyle: { color: INK, fontFamily: FONT, fontSize: 14 },
  extraCssText: 'border-radius:12px;box-shadow:0 14px 34px -14px rgba(15,58,64,.4)',
};

export default function Chart({ option, height, label, onPick }: {
  option: EChartsCoreOption;
  height: number;
  /** What the chart says, for screen readers. */
  label: string;
  /** A bar or slice was clicked: its position in the data. */
  onPick?: (index: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const chart = useRef<EChartsType | null>(null);
  const latest = useRef({ option, onPick });

  useEffect(() => {
    latest.current = { option, onPick };
    chart.current?.setOption(option, { notMerge: true });
  }, [option, onPick]);

  useEffect(() => {
    let gone = false;
    let watch: ResizeObserver | undefined;
    load().then((core) => {
      if (gone || !box.current) return;
      const c = core.init(box.current, null, { renderer: 'svg' });
      chart.current = c;
      c.setOption(latest.current.option);
      c.on('click', (e) => latest.current.onPick?.(e.dataIndex));
      watch = new ResizeObserver(() => c.resize());
      watch.observe(box.current);
    }).catch(() => {}); // offline: the numbers around the charts still work
    return () => {
      gone = true;
      watch?.disconnect();
      chart.current?.dispose();
      chart.current = null;
    };
  }, []);

  return <div ref={box} className="ca-chart" style={{ height }} role="img" aria-label={label} />;
}

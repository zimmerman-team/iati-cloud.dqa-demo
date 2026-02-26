'use client'

import styled from 'styled-components'
import { PieChart, Pie, Cell } from 'recharts'

const PASS_COLOR = '#3b7fcc'
const FAIL_COLOR = '#e05252'
const NA_COLOR = '#cccccc'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
`

const ChartTitle = styled.h3`
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.35;
  max-width: 140px;
  margin: 0;
`

const LegendRow = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 2px;
`

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  color: #444;
`

const LegendSwatch = styled.span<{ $color: string }>`
  display: inline-block;
  width: 9px;
  height: 9px;
  background: ${p => p.$color};
  border-radius: 1px;
`

export interface DonutChartProps {
  title: string
  passPercent: number
  failPercent: number
  naPercent?: number
}

export default function DonutChart({ title, passPercent, failPercent, naPercent = 0 }: DonutChartProps) {
  const total = passPercent + failPercent + naPercent || 1
  const data = [
    { name: 'Pass', value: (passPercent / total) * 100 },
    { name: 'Fail', value: (failPercent / total) * 100 },
    ...(naPercent > 0 ? [{ name: 'N/A', value: (naPercent / total) * 100 }] : []),
  ]

  return (
    <Wrapper>
      <ChartTitle>{title}</ChartTitle>
      <PieChart width={130} height={105}>
        <Pie
          data={data}
          cx={65}
          cy={52}
          innerRadius={32}
          outerRadius={46}
          dataKey="value"
          startAngle={90}
          endAngle={-270}
          paddingAngle={0}
          stroke="none"
        >
          <Cell fill={PASS_COLOR} />
          <Cell fill={FAIL_COLOR} />
          {naPercent > 0 && <Cell fill={NA_COLOR} />}
        </Pie>
      </PieChart>
      <LegendRow>
        <LegendItem>
          <LegendSwatch $color={PASS_COLOR} /> Pass
        </LegendItem>
        <LegendItem>
          <LegendSwatch $color={FAIL_COLOR} /> Fail
        </LegendItem>
        {naPercent > 0 && (
          <LegendItem>
            <LegendSwatch $color={NA_COLOR} /> N/A
          </LegendItem>
        )}
      </LegendRow>
    </Wrapper>
  )
}

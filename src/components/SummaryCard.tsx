'use client'

import styled from 'styled-components'
import type { OrganisationSummary } from '@/types'
import { formatBudget } from '@/lib/data'

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
`

const Th = styled.th`
  background: #1c5f78;
  color: #fff;
  padding: 8px 12px;
  text-align: left;
  font-weight: 600;
  font-size: 13px;
`

const Tr = styled.tr`
  &:nth-child(even) td {
    background: #eaf1f5;
  }
  &:nth-child(odd) td {
    background: #fff;
  }
`

const Td = styled.td<{ $align?: string }>`
  padding: 7px 12px;
  color: #222;
  text-align: ${p => p.$align ?? 'left'};
`

const orgLabel = (id: string) => {
  const map: Record<string, string> = {
    'GB-GOV-1': 'FCDO',
    'GB-GOV-3': 'British Council',
  }
  return map[id] ?? id
}

interface Props {
  summary: OrganisationSummary
}

export default function SummaryCard({ summary }: Props) {
  const label = orgLabel(summary.organisation)

  return (
    <Table>
      <thead>
        <tr>
          <Th>{label}</Th>
          <Th>IATI Total</Th>
        </tr>
      </thead>
      <tbody>
        <Tr>
          <Td>Active Programmes</Td>
          <Td>{summary.total_programmes.toLocaleString('en-GB')}</Td>
        </Tr>
        <Tr>
          <Td>Active Projects</Td>
          <Td>{summary.total_projects.toLocaleString('en-GB')}</Td>
        </Tr>
        <Tr>
          <Td>Total Budget</Td>
          <Td>{formatBudget(summary.total_budget)}</Td>
        </Tr>
      </tbody>
    </Table>
  )
}

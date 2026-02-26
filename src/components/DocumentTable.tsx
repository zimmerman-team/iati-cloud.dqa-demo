'use client'

import styled from 'styled-components'
import type { DQAPercentages, ActiveFilter } from '@/types'

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
`

const Th = styled.th<{ $align?: string }>`
  background: #1c5f78;
  color: #fff;
  padding: 8px 12px;
  text-align: ${p => p.$align ?? 'left'};
  font-weight: 600;
  font-size: 13px;
`

const FilterTr = styled.tr<{ $active: boolean }>`
  cursor: pointer;

  td {
    transition: background 0.1s;
    border-left: 3px solid ${p => (p.$active ? '#1c5f78' : 'transparent')};
  }

  &:nth-child(even) td {
    background: ${p => (p.$active ? '#c8e0ec' : '#eaf1f5')};
  }

  &:nth-child(odd) td {
    background: ${p => (p.$active ? '#c8e0ec' : '#fff')};
  }

  &:hover td {
    background: ${p => (p.$active ? '#b8d5e8' : '#dff0f8')};
  }
`

const Td = styled.td<{ $align?: string }>`
  padding: 7px 12px;
  color: #222;
  text-align: ${p => p.$align ?? 'left'};
`

const Pct = styled.span<{ $pass: boolean }>`
  font-weight: 700;
  color: ${p => (p.$pass ? '#27ae60' : '#c0392b')};
`

const PASS_THRESHOLD = 90

// filterKey matches ActivityValidationResult.documents[].document_type in the API response
const DOC_ROWS: { label: string; key: keyof DQAPercentages; filterKey: string }[] = [
  { label: 'Business Case', key: 'document_business_case_percentage', filterKey: 'business_case' },
  { label: 'Logical Framework', key: 'document_logical_framework_percentage', filterKey: 'logical_framework' },
  { label: 'Annual Review', key: 'document_annual_review_percentage', filterKey: 'annual_review' },
]

interface Props {
  percentages: DQAPercentages | null
  activeFilter: ActiveFilter | null
  onFilterChange: (filter: ActiveFilter) => void
}

export default function DocumentTable({ percentages, activeFilter, onFilterChange }: Readonly<Props>) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Document Publication</Th>
          <Th $align="right">Rating</Th>
        </tr>
      </thead>
      <tbody>
        {DOC_ROWS.map(({ label, key, filterKey }) => {
          const value = percentages?.[key] ?? null
          const isActive = activeFilter?.type === 'document' && activeFilter.key === filterKey
          return (
            <FilterTr
              key={key}
              $active={isActive}
              onClick={() => onFilterChange({ type: 'document', key: filterKey })}
              title={`Click to filter failed activities by ${label}`}
            >
              <Td>{label}</Td>
              <Td $align="right">
                {value !== null ? (
                  <Pct $pass={value >= PASS_THRESHOLD}>{value}%</Pct>
                ) : (
                  <span style={{ color: '#999' }}>—</span>
                )}
              </Td>
            </FilterTr>
          )
        })}
      </tbody>
    </Table>
  )
}

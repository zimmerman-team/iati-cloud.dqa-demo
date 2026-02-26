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

// filterKey matches ActivityValidationResult.attributes[].attribute in the API response
const ATTRIBUTE_ROWS: { label: string; key: keyof DQAPercentages; filterKey: string }[] = [
  { label: 'Title', key: 'title_percentage', filterKey: 'title' },
  { label: 'Description', key: 'description_percentage', filterKey: 'description' },
  { label: 'Start Date', key: 'start_date_percentage', filterKey: 'start_date' },
  { label: 'End Date', key: 'end_date_percentage', filterKey: 'end_date' },
  { label: 'Sector', key: 'sector_percentage', filterKey: 'sector' },
  { label: 'Location Data', key: 'location_data_percentage', filterKey: 'location' },
  { label: 'Participating Organisations', key: 'participating_organisations_percentage', filterKey: 'participating_org' },
]

interface Props {
  percentages: DQAPercentages | null
  activeFilter: ActiveFilter | null
  onFilterChange: (filter: ActiveFilter) => void
}

export default function AttributesTable({ percentages, activeFilter, onFilterChange }: Readonly<Props>) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Programme Attributes</Th>
          <Th $align="right">Rating</Th>
        </tr>
      </thead>
      <tbody>
        {ATTRIBUTE_ROWS.map(({ label, key, filterKey }) => {
          const value = percentages?.[key] ?? null
          const isActive = activeFilter?.type === 'attribute' && activeFilter.key === filterKey
          return (
            <FilterTr
              key={key}
              $active={isActive}
              onClick={() => onFilterChange({ type: 'attribute', key: filterKey })}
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

'use client'

import { useState } from 'react'
import styled from 'styled-components'
import type { ActivityValidationResult, ActiveFilter } from '@/types'

// Maps API attribute keys → human-readable labels
const ATTR_LABELS: Record<string, string> = {
  title: 'Title',
  description: 'Description',
  start_date: 'Start Date',
  end_date: 'End Date',
  sector: 'Sector',
  location: 'Location Data',
  participating_org: 'Participating Organisations',
}

// Maps API document_type values → human-readable labels
const DOC_LABELS: Record<string, string> = {
  business_case: 'Business Case',
  logical_framework: 'Logical Framework',
  annual_review: 'Annual Review',
}

// ─── Styled components ──────────────────────────────────────────────────────

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  flex-wrap: wrap;
`

const SectionTitle = styled.h2`
  font-size: 15px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
`

const CountBadge = styled.span`
  background: #1c5f78;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
`

const FilterBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #daedf5;
  border: 1px solid #9ecfe4;
  color: #1c5f78;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
`

const ClearBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: #1c5f78;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  padding: 0 0 0 2px;

  &:hover {
    color: #c0392b;
  }
`

const SearchWrapper = styled.div`
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0;
  border: 1px solid #c4d4dc;
  border-radius: 4px;
  overflow: hidden;
  background: #fff;

  &:focus-within {
    border-color: #1c5f78;
    box-shadow: 0 0 0 2px rgba(28, 95, 120, 0.15);
  }
`

const SearchInput = styled.input`
  border: none;
  outline: none;
  padding: 5px 8px;
  font-size: 12px;
  width: 200px;
  background: transparent;
  color: #222;

  &::placeholder {
    color: #aaa;
  }
`

const SearchClearBtn = styled.button`
  background: none;
  border: none;
  border-left: 1px solid #e0e6ea;
  padding: 0 7px;
  cursor: pointer;
  color: #888;
  font-size: 14px;
  line-height: 1;
  height: 100%;
  display: flex;
  align-items: center;

  &:hover {
    color: #c0392b;
    background: #fdf0f0;
  }
`

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
`

const Th = styled.th<{ $width?: string; $align?: string }>`
  background: #1c5f78;
  color: #fff;
  padding: 8px 12px;
  text-align: ${p => p.$align ?? 'left'};
  font-weight: 600;
  font-size: 13px;
  white-space: nowrap;
  ${p => p.$width ? `width: ${p.$width};` : ''}
`

const Tr = styled.tr`
  &:nth-child(even) td {
    background: #eaf1f5;
  }
  &:nth-child(odd) td {
    background: #fff;
  }
`

const Td = styled.td<{ $vAlign?: string }>`
  padding: 8px 12px;
  color: #222;
  vertical-align: ${p => p.$vAlign ?? 'top'};
`

const IatiId = styled.span`
  font-family: monospace;
  font-size: 12px;
  color: #555;
`

const HierarchyBadge = styled.span<{ $hierarchy: number }>`
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 3px;
  background: ${p => (p.$hierarchy === 1 ? '#d4eaf4' : '#e8f5e9')};
  color: ${p => (p.$hierarchy === 1 ? '#1c5f78' : '#276749')};
  white-space: nowrap;
`

const IssueList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const IssueItem = styled.li<{ $highlighted: boolean }>`
  font-size: 12px;
  padding: 3px 7px;
  border-radius: 3px;
  border-left: 3px solid ${p => (p.$highlighted ? '#1c5f78' : '#e0e0e0')};
  background: ${p => (p.$highlighted ? '#daedf5' : 'transparent')};
  color: #333;
  line-height: 1.4;
`

const IssueLabel = styled.span`
  font-weight: 700;
  margin-right: 4px;
`

const EmptyRow = styled.td`
  padding: 20px;
  text-align: center;
  color: #888;
  font-style: italic;
`

// ─── Helpers ────────────────────────────────────────────────────────────────

function applyFilter(
  activities: ActivityValidationResult[],
  filter: ActiveFilter | null,
): ActivityValidationResult[] {
  if (!filter) return activities
  if (filter.type === 'attribute') {
    return activities.filter(a =>
      a.attributes.some(attr => attr.attribute === filter.key && attr.status === 'fail'),
    )
  }
  return activities.filter(a =>
    a.documents.some(doc => doc.document_type === filter.key && doc.status === 'fail'),
  )
}

function applySearch(
  activities: ActivityValidationResult[],
  term: string,
): ActivityValidationResult[] {
  const trimmed = term.trim()
  if (!trimmed) return activities
  const lower = trimmed.toLowerCase()
  return activities.filter(a => a.iati_identifier.toLowerCase().includes(lower))
}

function getFilterLabel(filter: ActiveFilter): string {
  if (filter.type === 'attribute') return ATTR_LABELS[filter.key] ?? filter.key
  return DOC_LABELS[filter.key] ?? filter.key
}

// ─── Component ──────────────────────────────────────────────────────────────

interface Props {
  activities: ActivityValidationResult[]
  activeFilter: ActiveFilter | null
  onClearFilter: () => void
}

export default function FailedActivitiesTable({
  activities,
  activeFilter,
  onClearFilter,
}: Readonly<Props>) {
  const [search, setSearch] = useState('')

  const displayed = applySearch(applyFilter(activities, activeFilter), search)

  return (
    <section>
      <SectionHeader>
        <SectionTitle>Failed Activities</SectionTitle>
        <CountBadge>{displayed.length} of {activities.length}</CountBadge>
        {activeFilter && (
          <FilterBadge>
            Filtered by: {getFilterLabel(activeFilter)}
            <ClearBtn onClick={onClearFilter} title="Clear filter" aria-label="Clear filter">
              ×
            </ClearBtn>
          </FilterBadge>
        )}
        <SearchWrapper>
          <SearchInput
            type="text"
            placeholder="Search IATI identifier…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search by IATI identifier"
          />
          {search && (
            <SearchClearBtn
              onClick={() => setSearch('')}
              title="Clear search"
              aria-label="Clear search"
            >
              ×
            </SearchClearBtn>
          )}
        </SearchWrapper>
      </SectionHeader>

      <Table>
        <thead>
          <tr>
            <Th $width="160px">IATI Identifier</Th>
            <Th>Activity Title</Th>
            <Th $width="100px" $align="center">Type</Th>
            <Th>Issues</Th>
          </tr>
        </thead>
        <tbody>
          {displayed.length === 0 ? (
            <tr>
              <EmptyRow colSpan={4}>No activities match the current filter.</EmptyRow>
            </tr>
          ) : (
            displayed.map(activity => {
              const failingAttrs = activity.attributes.filter(a => a.status === 'fail')
              const failingDocs = activity.documents.filter(d => d.status === 'fail')

              return (
                <Tr key={activity.iati_identifier}>
                  <Td $vAlign="middle">
                    <IatiId>{activity.iati_identifier}</IatiId>
                  </Td>
                  <Td>{activity.title}</Td>
                  <Td $vAlign="middle" style={{ textAlign: 'center' }}>
                    <HierarchyBadge $hierarchy={activity.hierarchy}>
                      {activity.hierarchy === 1 ? 'Programme' : 'Project'}
                    </HierarchyBadge>
                  </Td>
                  <Td>
                    <IssueList>
                      {failingAttrs.map(attr => (
                        <IssueItem
                          key={attr.attribute}
                          $highlighted={
                            activeFilter?.type === 'attribute' &&
                            activeFilter.key === attr.attribute
                          }
                        >
                          <IssueLabel>
                            {ATTR_LABELS[attr.attribute] ?? attr.attribute}:
                          </IssueLabel>
                          {attr.message}
                        </IssueItem>
                      ))}
                      {failingDocs.map(doc => (
                        <IssueItem
                          key={doc.document_type}
                          $highlighted={
                            activeFilter?.type === 'document' &&
                            activeFilter.key === doc.document_type
                          }
                        >
                          <IssueLabel>
                            {DOC_LABELS[doc.document_type] ?? doc.document_type}:
                          </IssueLabel>
                          {doc.message}
                        </IssueItem>
                      ))}
                    </IssueList>
                  </Td>
                </Tr>
              )
            })
          )}
        </tbody>
      </Table>
    </section>
  )
}

'use client'

import { useState, useCallback } from 'react'
import styled from 'styled-components'
import type { DQAResponse, ActiveFilter } from '@/types'
import FilterBar from './FilterBar'
import RagSection from './RagSection'
import AttributesTable from './AttributesTable'
import SummaryCard from './SummaryCard'
import DocumentTable from './DocumentTable'
import FailedActivitiesTable from './FailedActivitiesTable'
import RulesModal from './RulesModal'

const Page = styled.div`
  background: #f5f6f8;
  min-height: 100vh;
  padding: 32px 24px;
`

const Card = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  padding: 28px 32px 36px;
`

const TitleRow = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
`

const Title = styled.h1`
  font-size: 20px;
  font-weight: 700;
  color: #1a1a1a;
  letter-spacing: 0.01em;
  margin: 0;
`

const InfoButton = styled.button`
  position: absolute;
  right: 0;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid #1c5f78;
  background: transparent;
  color: #1c5f78;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: #1c5f78;
    color: #fff;
  }
`

const BottomGrid = styled.div`
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 20px;
  align-items: start;
`

const Divider = styled.hr`
  border: none;
  border-top: 1px solid #e0e6ea;
  margin: 28px 0;
`

interface Props {
  data: DQAResponse
}

export default function Dashboard({ data }: Readonly<Props>) {
  const [activeFilter, setActiveFilter] = useState<ActiveFilter | null>(null)
  const [rulesOpen, setRulesOpen] = useState(false)

  const handleFilterChange = useCallback((filter: ActiveFilter) => {
    setActiveFilter(prev =>
      prev?.type === filter.type && prev?.key === filter.key ? null : filter
    )
  }, [])

  const clearFilter = useCallback(() => setActiveFilter(null), [])

  return (
    <Page>
      <Card>
        <TitleRow>
          <Title>IATI Data Quality Dashboard</Title>
          <InfoButton
            onClick={() => setRulesOpen(true)}
            title="View validation rules & methodology"
            aria-label="View validation rules & methodology"
          >
            ?
          </InfoButton>
        </TitleRow>

        <FilterBar />
        <RagSection data={data} />

        <BottomGrid>
          <AttributesTable
            percentages={data.percentages}
            activeFilter={activeFilter}
            onFilterChange={handleFilterChange}
          />
          <SummaryCard summary={data.summary} />
          <DocumentTable
            percentages={data.percentages}
            activeFilter={activeFilter}
            onFilterChange={handleFilterChange}
          />
        </BottomGrid>

        <Divider />

        <FailedActivitiesTable
          activities={data.failed_activities}
          activeFilter={activeFilter}
          onClearFilter={clearFilter}
        />
      </Card>

      {rulesOpen && <RulesModal onClose={() => setRulesOpen(false)} />}
    </Page>
  )
}

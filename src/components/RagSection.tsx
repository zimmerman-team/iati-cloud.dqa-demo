'use client'

import styled from 'styled-components'
import type { DQAResponse } from '@/types'
import { avg } from '@/lib/data'
import DonutChart from './DonutChart'

const Section = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 28px;
  padding: 16px 0;
`

interface Props {
  data: DQAResponse
}

function computeRags(data: DQAResponse) {
  const p = data.percentages

  if (!p) {
    // Fall back to activity-level counts
    const total = data.pass_count + data.fail_count + data.not_applicable_count || 1
    const passP = (data.pass_count / total) * 100
    const failP = (data.fail_count / total) * 100
    const naP = (data.not_applicable_count / total) * 100
    return {
      overall: { pass: passP, fail: failP, na: naP },
      orgData: { pass: passP, fail: failP, na: naP },
      progData: { pass: passP, fail: failP, na: naP },
      docPub: { pass: passP, fail: failP, na: naP },
    }
  }

  const progAttrAvg = avg(
    p.title_percentage,
    p.description_percentage,
    p.start_date_percentage,
    p.end_date_percentage,
    p.sector_percentage,
    p.location_data_percentage,
    p.participating_organisations_percentage,
  )

  const docAvg = avg(
    p.document_business_case_percentage,
    p.document_logical_framework_percentage,
    p.document_annual_review_percentage,
  )

  const overallAvg = avg(progAttrAvg, docAvg)

  const toSegments = (passP: number) => ({
    pass: passP,
    fail: 100 - passP,
    na: 0,
  })

  return {
    overall: toSegments(overallAvg),
    orgData: toSegments(progAttrAvg),
    progData: toSegments(progAttrAvg),
    docPub: toSegments(docAvg),
  }
}

export default function RagSection({ data }: Props) {
  const rags = computeRags(data)

  return (
    <Section>
      <DonutChart
        title="Overall RAG Rating"
        passPercent={rags.overall.pass}
        failPercent={rags.overall.fail}
        naPercent={rags.overall.na}
      />
      <DonutChart
        title="Organisational Data RAG Rating"
        passPercent={rags.orgData.pass}
        failPercent={rags.orgData.fail}
        naPercent={rags.orgData.na}
      />
      <DonutChart
        title="Programme Data RAG Rating"
        passPercent={rags.progData.pass}
        failPercent={rags.progData.fail}
        naPercent={rags.progData.na}
      />
      <DonutChart
        title="Document Publication RAG Rating"
        passPercent={rags.docPub.pass}
        failPercent={rags.docPub.fail}
        naPercent={rags.docPub.na}
      />
    </Section>
  )
}

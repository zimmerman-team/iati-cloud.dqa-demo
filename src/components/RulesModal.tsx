'use client'

import { useEffect } from 'react'
import styled from 'styled-components'

// ─── Types ───────────────────────────────────────────────────────────────────

type Status = 'PASS' | 'FAIL' | 'N/A'

interface Rule {
  condition: string
  status: Status
  message?: string
  percentage?: string  // only attribute rules carry a percentage
}

interface AttrSection {
  name: string
  source: string
  rules: Rule[]
  note?: string
}

interface DocSection {
  name: string
  pattern: string
  rules: Rule[]
}

// ─── Rule data (sourced from VALIDATOR_RULES.md) ──────────────────────────────

const ATTRIBUTE_SECTIONS: AttrSection[] = [
  {
    name: 'Title',
    source: 'title.narrative (first element)',
    note: 'Acronym detection regex: (?<!\\w)(?:[A-Z]{2,}|[A-Za-z](?:\\.[A-Za-z])+\\.?)(?!\\w). Words in data/non_acronyms.json are excluded.',
    rules: [
      { condition: 'Field missing or empty',        status: 'FAIL', message: 'Title is missing',                                                  percentage: '0%' },
      { condition: 'Length < 60 characters',         status: 'FAIL', message: 'Title is too short (N characters, minimum 60 required)',           percentage: 'len ÷ 60 × 100' },
      { condition: 'Contains unexpanded acronyms',   status: 'FAIL', message: 'Title contains potential acronyms that should be expanded: …',     percentage: '(1 − Σ len(acronym) ÷ len(title)) × 100' },
      { condition: 'All checks pass',                status: 'PASS',                                                                               percentage: '100%' },
    ],
  },
  {
    name: 'Description',
    source: 'description.narrative (first element), compared against title.narrative',
    rules: [
      { condition: 'Field missing or empty',                         status: 'FAIL', message: 'Description is missing',                  percentage: '0%' },
      { condition: 'Description equals title (case-insensitive)',    status: 'FAIL', message: 'Description is a repeat of the title',   percentage: '0%' },
      { condition: 'len(description) ≤ len(title)',                  status: 'FAIL', message: 'Description must be longer than title',  percentage: 'len(description) ÷ len(title) × 100' },
      { condition: 'All checks pass',                                status: 'PASS',                                                    percentage: '100%' },
    ],
  },
  {
    name: 'Start Date',
    source: 'activity-date.start-actual (first element)',
    note: 'Default dates (e.g. 1900-01-01, 1970-01-01) are stored in data/default_dates.json and editable via the config API.',
    rules: [
      { condition: 'Field missing or empty',              status: 'FAIL', message: 'Start date is missing',                    percentage: '0%' },
      { condition: 'Matches a known default/system date', status: 'FAIL', message: 'Start date is a default system date: YYYY-MM-DD', percentage: '0%' },
      { condition: 'Cannot be parsed',                    status: 'FAIL', message: 'Invalid start date format: …',            percentage: '0%' },
      { condition: 'All checks pass',                     status: 'PASS',                                                     percentage: '100%' },
    ],
  },
  {
    name: 'End Date',
    source: 'activity-date.end-planned (preferred) or activity-date.end-actual',
    rules: [
      { condition: 'Both end date fields missing',                       status: 'FAIL', message: 'End date is missing',                  percentage: '0%' },
      { condition: 'Cannot be parsed',                                   status: 'FAIL', message: 'Invalid end date format: …',           percentage: '0%' },
      { condition: 'End date ≤ start date (when start date present)',    status: 'FAIL', message: 'End date must be after start date',    percentage: '0%' },
      { condition: 'All checks pass',                                    status: 'PASS',                                                  percentage: '100%' },
    ],
  },
  {
    name: 'Sector',
    source: 'sector.code / sector.percentage (activity-level); transaction.sector.code (fallback)',
    note: 'Sector percentage tolerance is configurable (sector_tolerance, default ±0.02). Percentages are optional — if absent, only code validity is checked.',
    rules: [
      { condition: 'No activity-level AND no transaction-level sectors',          status: 'FAIL', message: 'No sectors defined',                                                        percentage: '0%' },
      { condition: 'No activity-level sectors, transaction-level present',        status: 'N/A',  message: 'No activity-level sectors defined, only transaction-level sectors',         percentage: '100%' },
      { condition: 'Any sector code is not exactly 5 digits',                     status: 'FAIL', message: 'All sectors must use 5-digit DAC CRS codes',                               percentage: '(valid ÷ total) × 100' },
      { condition: 'Sector percentages present and do not sum to 100% (±0.02)',   status: 'FAIL', message: 'Sector percentages must sum to 100% (got N%)',                             percentage: 'actual sum' },
      { condition: 'All checks pass',                                             status: 'PASS',                                                                                       percentage: '100%' },
    ],
  },
  {
    name: 'Location',
    source: 'recipient-country and recipient-region codes/percentages; transaction-level codes as fallback',
    note: 'Location percentage tolerance is configurable (location_tolerance, default ±0.02). Evaluated via three mutually exclusive paths checked in order.',
    rules: [
      { condition: 'Path A — transaction-level country/region codes present (takes priority)',   status: 'N/A',  message: 'No activity-level locations defined, only transaction-level locations', percentage: '100%' },
      { condition: 'Path B — no codes at all (no percentages, no transaction codes)',            status: 'FAIL', message: 'No location (country or region) specified',                             percentage: '0%' },
      { condition: 'Path B — exactly one country/region code (100% implied)',                    status: 'PASS',                                                                                    percentage: '100%' },
      { condition: 'Path B — multiple codes, no percentages',                                    status: 'FAIL', message: 'Multiple locations specified without percentages',                       percentage: '0%' },
      { condition: 'Path C — activity-level percentages present, do not sum to 100%',           status: 'FAIL', message: 'Location percentages must sum to 100% (got N%)',                        percentage: 'actual sum' },
      { condition: 'Path C — percentages sum to 100% (±0.02)',                                  status: 'PASS',                                                                                    percentage: 'actual sum' },
    ],
  },
  {
    name: 'Participating Organisations',
    source: 'participating-org.ref',
    rules: [
      { condition: 'Field missing or all values empty', status: 'FAIL', message: 'No participating organisations defined', percentage: '0%' },
      { condition: 'At least one organisation present', status: 'PASS',                                                    percentage: '100%' },
    ],
  },
]

const DOCUMENT_SECTIONS: DocSection[] = [
  {
    name: 'Business Case',
    pattern: 'Business Case.*Published',
    rules: [
      { condition: 'Activity is on the exemption list',   status: 'N/A',  message: 'Activity is exempt from document requirements' },
      { condition: 'No start date',                       status: 'N/A',  message: 'No start date available' },
      { condition: 'Started before 2011-01-01',           status: 'N/A',  message: 'Activity started before 2011-01-01' },
      { condition: 'Started within the last 3 months',   status: 'N/A',  message: 'Activity started less than 3 months ago' },
      { condition: 'Document published',                  status: 'PASS' },
      { condition: 'Document not published',              status: 'FAIL', message: 'Business Case document not published' },
    ],
  },
  {
    name: 'Logical Framework',
    pattern: 'Logical Framework.*Published',
    rules: [
      { condition: 'Activity is on the exemption list',   status: 'N/A',  message: 'Activity is exempt from document requirements' },
      { condition: 'No start date',                       status: 'N/A',  message: 'No start date available' },
      { condition: 'Started within the last 3 months',   status: 'N/A',  message: 'Activity started less than 3 months ago' },
      { condition: 'Document published',                  status: 'PASS' },
      { condition: 'Document not published',              status: 'FAIL', message: 'Logical Framework document not published' },
    ],
  },
  {
    name: 'Annual Review',
    pattern: 'Annual Review.*Published',
    rules: [
      { condition: 'Activity is on the exemption list',   status: 'N/A',  message: 'Activity is exempt from document requirements' },
      { condition: 'No start date',                       status: 'N/A',  message: 'No start date available' },
      { condition: 'Started within the last 19 months',  status: 'N/A',  message: 'Activity started less than 19 months ago' },
      { condition: 'Document published',                  status: 'PASS' },
      { condition: 'Document not published',              status: 'FAIL', message: 'Annual Review document not published' },
    ],
  },
]

// ─── Styled components ────────────────────────────────────────────────────────

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 1000;
`

const ModalCard = styled.div`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1001;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  width: min(860px, 95vw);
  max-height: 88vh;
  display: flex;
  flex-direction: column;
`

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 22px;
  border-bottom: 1px solid #e0e6ea;
  flex-shrink: 0;
`

const ModalTitle = styled.h2`
  font-size: 16px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
`

const CloseBtn = styled.button`
  background: none;
  border: none;
  font-size: 22px;
  line-height: 1;
  color: #666;
  cursor: pointer;
  padding: 0 4px;

  &:hover { color: #c0392b; }
`

const ModalBody = styled.div`
  overflow-y: auto;
  padding: 20px 22px 28px;
  display: flex;
  flex-direction: column;
  gap: 28px;
`

const Section = styled.section``

const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #fff;
  background: #1c5f78;
  padding: 5px 10px;
  border-radius: 3px;
  margin: 0 0 14px;
`

const SubSection = styled.div`
  margin-bottom: 20px;

  &:last-child { margin-bottom: 0; }
`

const SubTitle = styled.h4`
  font-size: 13px;
  font-weight: 700;
  color: #1c5f78;
  margin: 0 0 4px;
`

const SourceLine = styled.p`
  font-size: 11px;
  color: #777;
  margin: 0 0 8px;
  font-style: italic;
`

const NoteLine = styled.p`
  font-size: 11px;
  color: #666;
  margin: 6px 0 0;
  font-style: italic;
`

const RuleTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
`

const RTh = styled.th<{ $align?: string }>`
  background: #f0f4f7;
  color: #444;
  font-weight: 600;
  padding: 5px 10px;
  text-align: ${p => p.$align ?? 'left'};
  border-bottom: 1px solid #d8e3ea;
  white-space: nowrap;
`

const RTr = styled.tr`
  &:nth-child(even) td { background: #f9fbfc; }
  &:nth-child(odd)  td { background: #fff; }
`

const RTd = styled.td<{ $align?: string }>`
  padding: 5px 10px;
  color: #333;
  text-align: ${p => p.$align ?? 'left'};
  vertical-align: top;
  border-bottom: 1px solid #edf1f4;
`

const StatusBadge = styled.span<{ $status: Status }>`
  display: inline-block;
  padding: 1px 7px;
  border-radius: 3px;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
  ${p => {
    if (p.$status === 'PASS') return 'background:#e8f7ef; color:#196f3d;'
    if (p.$status === 'FAIL') return 'background:#fdeeee; color:#922b21;'
    return 'background:#f0f2f3; color:#566573;'
  }}
`

const ProseText = styled.p`
  font-size: 13px;
  color: #333;
  margin: 0 0 8px;
  line-height: 1.55;
`

const InlineCode = styled.code`
  background: #f0f4f7;
  border-radius: 3px;
  padding: 1px 5px;
  font-size: 11px;
  font-family: monospace;
  color: #1c5f78;
`

const PatternTag = styled.span`
  display: inline-block;
  background: #f0f4f7;
  border: 1px solid #d0dde5;
  border-radius: 3px;
  padding: 1px 7px;
  font-family: monospace;
  font-size: 11px;
  color: #1c5f78;
  margin-bottom: 8px;
`

// ─── Render helpers ───────────────────────────────────────────────────────────

function AttributeRuleTable({ rules, hasPercentage }: { rules: Rule[]; hasPercentage: boolean }) {
  return (
    <RuleTable>
      <thead>
        <tr>
          <RTh>Condition</RTh>
          <RTh>Status</RTh>
          <RTh>Message</RTh>
          {hasPercentage && <RTh $align="right">Percentage</RTh>}
        </tr>
      </thead>
      <tbody>
        {rules.map((r, i) => (
          <RTr key={i}>
            <RTd>{r.condition}</RTd>
            <RTd><StatusBadge $status={r.status}>{r.status}</StatusBadge></RTd>
            <RTd style={{ color: '#666', fontStyle: r.message ? 'normal' : 'italic' }}>
              {r.message ?? '—'}
            </RTd>
            {hasPercentage && <RTd $align="right" style={{ fontFamily: 'monospace', fontSize: 11 }}>{r.percentage ?? '—'}</RTd>}
          </RTr>
        ))}
      </tbody>
    </RuleTable>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
  onClose: () => void
}

export default function RulesModal({ onClose }: Readonly<Props>) {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <>
      <Overlay onClick={onClose} aria-hidden="true" />
      <ModalCard role="dialog" aria-modal="true" aria-label="Validation Rules & Methodology">

        <ModalHeader>
          <ModalTitle>Validation Rules &amp; Methodology</ModalTitle>
          <CloseBtn onClick={onClose} aria-label="Close">×</CloseBtn>
        </ModalHeader>

        <ModalBody>

          {/* ── Activity Scope ─────────────────────────────────────────── */}
          <Section>
            <SectionTitle>Activity Scope</SectionTitle>

            <SubSection>
              <SubTitle>Included Activities</SubTitle>
              <ProseText>
                The assessment covers <strong>all Programmes (H1 activities)</strong> at implementation stage
                and <strong>all Projects (H2 activities)</strong> where appropriate — that is, where the
                relevant data element exists. Activities closed within the <strong>last 18 months</strong> are
                also included (month-level accuracy; day precision is not required).
              </ProseText>

              <RuleTable>
                <thead>
                  <tr>
                    <RTh>Status Code</RTh>
                    <RTh>Label</RTh>
                    <RTh>Included</RTh>
                  </tr>
                </thead>
                <tbody>
                  <RTr>
                    <RTd><InlineCode>1</InlineCode></RTd>
                    <RTd>Pipeline / Identification</RTd>
                    <RTd>Yes (very few instances)</RTd>
                  </RTr>
                  <RTr>
                    <RTd><InlineCode>2</InlineCode></RTd>
                    <RTd>Implementation</RTd>
                    <RTd>Yes</RTd>
                  </RTr>
                  <RTr>
                    <RTd><InlineCode>4</InlineCode></RTd>
                    <RTd>Closed</RTd>
                    <RTd>Yes — within last 18 months only</RTd>
                  </RTr>
                  <RTr>
                    <RTd><InlineCode>3 / 5 / 6</InlineCode></RTd>
                    <RTd>Finalisation / Cancelled / Suspended</RTd>
                    <RTd>No</RTd>
                  </RTr>
                </tbody>
              </RuleTable>
            </SubSection>
          </Section>

          {/* ── Budget ─────────────────────────────────────────────────── */}
          <Section>
            <SectionTitle>Total Budget Calculation</SectionTitle>

            <SubSection>
              <SubTitle>Financial Year (April–March)</SubTitle>
              <ProseText>
                The <strong>Total Budget</strong> is the sum of all <InlineCode>budget</InlineCode> elements
                across <strong>H2 activities (projects)</strong> whose{' '}
                <InlineCode>period-start</InlineCode> and <InlineCode>period-end</InlineCode> fall within
                the current Financial Year (1 April – 31 March). Budgets are included regardless of the
                programme&apos;s activity status, because the budget period may differ from the 18-month
                activity scope window.
              </ProseText>
            </SubSection>
          </Section>

          {/* ── Attribute Rules ────────────────────────────────────────── */}
          <Section>
            <SectionTitle>Attribute Validation Rules</SectionTitle>
            <ProseText style={{ marginBottom: 16 }}>
              Applies to both H1 (programmes) and H2 (projects) unless noted. Each attribute
              contributes a <strong>percentage score</strong> (0–100) which feeds into the RAG ratings.
            </ProseText>

            {ATTRIBUTE_SECTIONS.map(sec => (
              <SubSection key={sec.name}>
                <SubTitle>{sec.name}</SubTitle>
                <SourceLine>Source: {sec.source}</SourceLine>
                <AttributeRuleTable rules={sec.rules} hasPercentage />
                {sec.note && <NoteLine>ⓘ {sec.note}</NoteLine>}
              </SubSection>
            ))}
          </Section>

          {/* ── Document Rules ─────────────────────────────────────────── */}
          <Section>
            <SectionTitle>Document Validation Rules</SectionTitle>
            <ProseText style={{ marginBottom: 16 }}>
              Document checks apply to <strong>H1 activities (programmes) only</strong>. Each check scans{' '}
              <InlineCode>document-link.title.narrative</InlineCode> for a matching pattern
              (case-insensitive regex). An activity on the exemption list is <em>not applicable</em> for
              all document checks.
            </ProseText>

            {DOCUMENT_SECTIONS.map(sec => (
              <SubSection key={sec.name}>
                <SubTitle>{sec.name}</SubTitle>
                <PatternTag>/{sec.pattern}/i</PatternTag>
                <AttributeRuleTable rules={sec.rules} hasPercentage={false} />
              </SubSection>
            ))}
          </Section>

        </ModalBody>
      </ModalCard>
    </>
  )
}

'use client'

import { Suspense, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import styled from 'styled-components'

const Bar = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 36px;
  margin-bottom: 28px;
  flex-wrap: wrap;
`

const FilterGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`

const Label = styled.label`
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  white-space: nowrap;
`

const Select = styled.select<{ $pending: boolean }>`
  border: 2px solid #333;
  border-radius: 4px;
  padding: 4px 28px 4px 8px;
  font-size: 14px;
  font-weight: 500;
  background-color: #fff;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23333' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  min-width: 80px;
  opacity: ${p => (p.$pending ? 0.6 : 1)};
  transition: opacity 0.15s;
`

const ORGS: Record<string, string> = {
  'GB-GOV-1':  'FCDO',
  'GB-GOV-6':  'Home Office',
  'GB-GOV-10': 'Department of Health and Social Care',
  'GB-GOV-13': 'Department for Energy, Security and Net Zero',
  'GB-GOV-51': 'UK Integrated Security Fund',
  'GB-GOV-26': 'Department of Science, Innovation and Technology',
  'GB-GOV-7':  'Department for Environment, Food and Rural Affairs',
  'GB-GOV-9':  'Department for Work and Pensions',
}

const COUNTRIES: Record<string, string> = {
  BD: 'Bangladesh',
  DZ: 'Algeria',
  ET: 'Ethiopia',
  KE: 'Kenya',
  NG: 'Nigeria',
  PK: 'Pakistan',
  SD: 'Sudan',
}

// ─── Inner component (needs Suspense because of useSearchParams) ─────────────

function FilterBarInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const org     = searchParams.get('org')     ?? 'GB-GOV-1'
  const country = searchParams.get('country') ?? 'all'
  const sector  = searchParams.get('sector')  ?? 'all'

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value === 'all') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    startTransition(() => {
      router.replace(`?${params.toString()}`)
    })
  }

  return (
    <Bar>
      <FilterGroup>
        <Label htmlFor="org-select">Organisation:</Label>
        <Select
          id="org-select"
          value={org}
          $pending={isPending}
          onChange={e => update('org', e.target.value)}
        >
          {Object.entries(ORGS).map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </Select>
      </FilterGroup>

      <FilterGroup>
        <Label htmlFor="country-select">Country/Region:</Label>
        <Select
          id="country-select"
          value={country}
          $pending={isPending}
          onChange={e => update('country', e.target.value)}
        >
          <option value="all">All</option>
          {Object.entries(COUNTRIES).map(([code, name]) => (
            <option key={code} value={code}>{name}</option>
          ))}
        </Select>
      </FilterGroup>

      <FilterGroup>
        <Label htmlFor="sector-select">Sector:</Label>
        <Select
          id="sector-select"
          value={sector}
          $pending={isPending}
          onChange={e => update('sector', e.target.value)}
        >
          <option value="all">All</option>
        </Select>
      </FilterGroup>
    </Bar>
  )
}

// ─── Public export wraps in Suspense (required by useSearchParams) ───────────

export default function FilterBar() {
  return (
    <Suspense fallback={<Bar />}>
      <FilterBarInner />
    </Suspense>
  )
}

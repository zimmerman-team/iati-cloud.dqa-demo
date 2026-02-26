import type { DQAResponse } from '@/types'

/**
 * Fetches DQA data for the given organisation and optional segmentation filters.
 *
 * To switch back to the local JSON file (e.g. for offline development), replace
 * the fetch block with:
 *
 *   const mod = await import('../../small_example_data.json')
 *   return mod.default as unknown as DQAResponse
 */
export async function getDQAData(
  organisation: string = 'GB-GOV-1',
  options: {
    countries?: string[]
    regions?: string[]
    sectors?: string[]
  } = {},
): Promise<DQAResponse> {
  // Only include segmentation keys that have actual values
  const segmentation: Record<string, string[]> = {}
  if (options.countries?.length) segmentation.countries = options.countries
  if (options.regions?.length)   segmentation.regions   = options.regions
  if (options.sectors?.length)   segmentation.sectors   = options.sectors

  const res = await fetch(`${process.env.DQA_API_URL}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': process.env.DQA_API_KEY ?? '',
    },
    body: JSON.stringify({
      organisation,
      ...(Object.keys(segmentation).length > 0 && { segmentation }),
      include_exemptions: true,
      require_funding_and_accountable: true,
    }),
    next: { revalidate: 3600 },
  })

  if (!res.ok) throw new Error(`DQA API error: ${res.status}`)
  return res.json()
}

export function formatBudget(budget: number): string {
  if (budget === 0) return '£0'
  if (budget >= 1e9) return `£${(budget / 1e9).toFixed(2)} Billion`
  if (budget >= 1e6) return `£${(budget / 1e6).toFixed(2)} Million`
  return `£${budget.toLocaleString('en-GB')}`
}

export function avg(...values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((a, b) => a + b, 0) / values.length
}

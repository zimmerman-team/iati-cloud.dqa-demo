import { getDQAData } from '@/lib/data'
import Dashboard from '@/components/Dashboard'

// Next.js passes URL search params as a prop to page components.
// FilterBar writes to these params; this component reads them and re-fetches.
interface PageProps {
  searchParams: {
    org?: string
    country?: string
    sector?: string
  }
}

export default async function Home({ searchParams }: Readonly<PageProps>) {
  const organisation = searchParams.org ?? 'GB-GOV-1'

  // 'all' means no filter — omit from the API request so it returns everything
  const countries = searchParams.country && searchParams.country !== 'all'
    ? [searchParams.country]
    : undefined
  const sectors = searchParams.sector && searchParams.sector !== 'all'
    ? [searchParams.sector]
    : undefined

  const data = await getDQAData(organisation, { countries, sectors })
  return <Dashboard data={data} />
}

export interface AttributeValidation {
  attribute: string
  details: Record<string, unknown>
  message: string | null
  status: 'pass' | 'fail' | 'not_applicable'
}

export interface DocumentValidation {
  document_type: string
  exemption_reason: string | null
  message: string | null
  published: boolean
  status: 'pass' | 'fail' | 'not_applicable'
}

export interface ActivityValidationResult {
  activity_status: string
  attributes: AttributeValidation[]
  documents: DocumentValidation[]
  failure_count: number
  hierarchy: number
  iati_identifier: string
  overall_status: 'pass' | 'fail' | 'not_applicable'
  title: string
}

export interface DQAPercentages {
  description_percentage: number
  document_annual_review_percentage: number
  document_business_case_percentage: number
  document_logical_framework_percentage: number
  end_date_percentage: number
  location_data_percentage: number
  participating_organisations_percentage: number
  sector_percentage: number
  start_date_percentage: number
  title_percentage: number
}

export interface OrganisationSummary {
  financial_year: string
  organisation: string
  total_budget: number
  total_programmes: number
  total_projects: number
}

/** Identifies which row is active in a summary table and drives the failed-activities filter. */
export type ActiveFilter =
  | { type: 'attribute'; key: string }   // matches ActivityValidationResult.attributes[].attribute
  | { type: 'document'; key: string }    // matches ActivityValidationResult.documents[].document_type

export interface DQAResponse {
  fail_count: number
  failed_activities: ActivityValidationResult[]
  generated_at: string
  not_applicable_count: number
  pass_count: number
  percentages: DQAPercentages | null
  summary: OrganisationSummary
}

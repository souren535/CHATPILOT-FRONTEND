export interface ToolExecution {
  id: string
  tool_name: string
  status: string
  result_summary?: string | null
  error_message?: string | null
  started_at: string
}

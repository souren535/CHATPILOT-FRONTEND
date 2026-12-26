export interface User { id: string; email: string; display_name: string | null; created_at: string }
export interface Project { id: string; name: string; description: string | null; instructions: string | null; created_at: string; updated_at: string }
export interface Conversation { id: string; owner_id: string; project_id: string | null; title: string; created_at: string; updated_at: string }
export interface Message { id: string; conversation_id: string; role: string; content: string; metadata_json: Record<string, unknown> | null; created_at: string }
export interface Document { id: string; filename: string; mime_type: string; file_size: number; status: string; project_id: string | null; conversation_id: string | null; created_at: string }
export interface McpServer { id: string; name: string; transport: string; status: string; last_error: string | null }
export interface McpTool { id: string; name: string; description: string | null; risk_level: string; enabled: boolean; requires_approval: boolean; input_schema: Record<string, unknown> }
export interface ToolApproval { id: string; tool_name: string; arguments: Record<string, unknown>; status: string; expires_at: string }
export interface Scope { project_id?: string; conversation_id?: string }
export interface ToolExecution { id: string; tool_name: string; status: string; result_summary: string | null; error_message: string | null; started_at: string }
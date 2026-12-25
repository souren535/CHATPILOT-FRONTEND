import { useEffect, useState } from 'react'
import { getToolExecutionHistory } from '../../services/mcpService';
import type { ToolExecution } from '../../../types/tool';
 
const statusStyles: Record<string, string> = {
  success: "bg-green-100 text-green-700",
  completed: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
  running: "bg-blue-100 text-blue-700",
  pending: "bg-yellow-100 text-yellow-700",
}; 

type McpActivityProps = {
  conversationId?: string | null
}

const McpActivity = ({ conversationId }: McpActivityProps) => {

  const [executions, setExecutions] = useState<ToolExecution[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  useEffect(()=>{
    if (!conversationId) {
        return;
    }
    let cancelled = false;
    const loadExecutions = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getToolExecutionHistory(conversationId);

            if (!cancelled) {
                setExecutions(data)
            }
        }catch{
            if(!cancelled){
                setError("Unable to load MCP activity");
            }
        }finally{
            if (!cancelled) setLoading(false)
        }
    };
    loadExecutions();

    return () => {
        cancelled = true
    }
  }, [conversationId])

  if (!conversationId) return null;

  return (
    <section className='mt-4 rounded-xl border border-gray-200 bg-white p-4'>
        <div className='mb-3 flex items-center justify-betwee'>
            <h3 className='text-sm font-semibold text-gray-800'>
                MCP tool Activity
            </h3>
            <span className='text-xs text-gray-500'>
                {executions.length} executaions
            </span>
        </div>
        {
            loading && (
                <p className='text-sm text-gray-500'> Loading activity...</p>
            )
        }
        {
            error && (
                 <p className="text-sm text-red-600">{error}</p>
            )
        }

        {
            !loading && !error && executions.length == 0 && (
                <p className="text-sm text-gray-500">
                     No MCP tools have been used in this conversation.
                </p>
            )
        }
        <div className="space-y-3">
            {executions.map((execution) => (
                <div
                    key={execution.id}
                    className="rounded-lg border border-gray-100 bg-gray-50 p-3"
                >
                    <div className="flex items-center justify-between gap-3">
                    <span className="break-all text-sm font-medium text-gray-800">
                        {execution.tool_name}
                    </span>

                    <span
                        className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
                        statusStyles[execution.status] ||
                        "bg-gray-100 text-gray-600"
                        }`}
                    >
                        {execution.status}
                    </span>
                    </div>

                    {execution.result_summary && (
                    <p className="mt-2 text-sm text-gray-600">
                        {execution.result_summary}
                    </p>
                    )}

                    {execution.error_message && (
                    <p className="mt-2 text-sm text-red-600">
                        {execution.error_message}
                    </p>
                    )}

                    <p className="mt-2 text-xs text-gray-400">
                    {new Date(execution.started_at).toLocaleString()}
                    </p>
                </div>
                ))}
            </div>

    </section>
  )
 }
 
 export default McpActivity

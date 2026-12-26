import api from "../API/api"
import type { ToolExecution } from "../../types/api"
export const getToolExecutionHistory = async (
    conversationId: string,
    limit = 50
): Promise<ToolExecution[]> => {
    const response = await api.get<ToolExecution[]>(
        `/conversations/${conversationId}/tool-executions`,
        {
            params: {limit},
        }
    );

    return response.data

};

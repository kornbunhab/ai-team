import { supabase } from '@/integrations/supabase/client';

export interface ToolResult {
  result: string;
  error?: string;
}

/**
 * Unified tool execution function.
 * Calls the generate-ai-response edge function which:
 * 1. Loads the user's API key from the database
 * 2. Validates the key
 * 3. Sends the request to Gemini with tool-specific prompts
 * 4. Saves the result to tool_runs
 * 5. Returns the generated content
 */
export async function runTool(toolSlug: string, input: Record<string, any>): Promise<string> {
  const { data, error } = await supabase.functions.invoke('generate-ai-response', {
    body: { toolSlug, input },
  });

  if (error) {
    throw new Error(error.message || 'Failed to run tool');
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data?.result || 'No output generated.';
}

/**
 * Check if the current user has an API key saved
 */
export async function checkApiKey(): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  
  const { data } = await supabase
    .from('api_keys')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();
  
  return !!data;
}

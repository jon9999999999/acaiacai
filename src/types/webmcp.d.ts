export type WebMcpToolDefinition = {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: string; description: string; enum?: string[] }>;
    required?: string[];
    additionalProperties?: boolean;
  };
  execute: (
    args?: Record<string, unknown>,
    client?: unknown
  ) => Promise<{
    content: Array<{ type: 'text'; text: string }>;
    structuredContent?: Record<string, unknown>;
    isError?: boolean;
  }>;
};

declare global {
  interface Navigator {
    modelContext?: {
      registerTool?: (tool: WebMcpToolDefinition) => void;
      unregisterTool?: (name: string) => void;
    };
  }
}

declare module 'react' {
  // Declarative WebMCP attributes on <form>
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
  }
}

export {};

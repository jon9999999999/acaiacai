'use client';

import { useEffect } from 'react';
import { mcpTools } from '@/lib/mcp-server';

export default function WebMcpProvider() {
  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const modelContext = navigator.modelContext;
    if (!modelContext?.registerTool) return;

    const registeredNames: string[] = [];
    for (const tool of mcpTools) {
      try {
        modelContext.registerTool({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
          execute: (args) => tool.execute(args),
        });
        registeredNames.push(tool.name);
      } catch {
        // Ignore if already registered by a prior navigation
      }
    }

    return () => {
      if (!modelContext.unregisterTool) return;
      for (const name of registeredNames) {
        try {
          modelContext.unregisterTool(name);
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  return null;
}

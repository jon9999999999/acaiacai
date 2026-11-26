import { NextRequest, NextResponse } from 'next/server';
import { MCP_SERVER_CARD, mcpTools } from '@/lib/mcp-server';
import { siteConfig } from '@/lib/seo';

type JsonRpcRequest = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version',
};

function jsonRpcSuccess(id: string | number | null | undefined, result: unknown) {
  return NextResponse.json(
    { jsonrpc: '2.0', id: id ?? null, result },
    { headers: CORS_HEADERS }
  );
}

function jsonRpcError(id: string | number | null | undefined, code: number, message: string, status = 200) {
  return NextResponse.json(
    { jsonrpc: '2.0', id: id ?? null, error: { code, message } },
    { status, headers: CORS_HEADERS }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      error: 'Method Not Allowed',
      message: 'Use POST with JSON-RPC 2.0 for Streamable HTTP MCP requests.',
      serverCard: `${siteConfig.url}/.well-known/mcp/server-card.json`,
    },
    {
      status: 405,
      headers: {
        ...CORS_HEADERS,
        Allow: 'POST, OPTIONS',
      },
    }
  );
}

export async function POST(request: NextRequest) {
  let body: JsonRpcRequest;
  try {
    body = (await request.json()) as JsonRpcRequest;
  } catch {
    return jsonRpcError(null, -32700, 'Parse error', 400);
  }

  if (!body || body.jsonrpc !== '2.0' || typeof body.method !== 'string') {
    return jsonRpcError(body?.id, -32600, 'Invalid Request', 400);
  }

  const { id, method, params = {} } = body;

  // Notifications have no id and expect 202 Accepted with no body
  if (id === undefined && method.startsWith('notifications/')) {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
  }

  switch (method) {
    case 'initialize': {
      const requestedVersion =
        typeof params.protocolVersion === 'string' ? params.protocolVersion : '2025-11-25';
      return jsonRpcSuccess(id, {
        protocolVersion: requestedVersion,
        capabilities: MCP_SERVER_CARD.capabilities,
        serverInfo: MCP_SERVER_CARD.serverInfo,
      });
    }

    case 'ping':
      return jsonRpcSuccess(id, {});

    case 'tools/list':
      return jsonRpcSuccess(id, {
        tools: mcpTools.map((t) => ({
          name: t.name,
          description: t.description,
          inputSchema: t.inputSchema,
        })),
      });

    case 'tools/call': {
      const toolName = typeof params.name === 'string' ? params.name : '';
      const toolArgs =
        params.arguments && typeof params.arguments === 'object'
          ? (params.arguments as Record<string, unknown>)
          : {};
      const tool = mcpTools.find((t) => t.name === toolName);
      if (!tool) {
        return jsonRpcError(id, -32602, `Unknown tool: ${toolName}`);
      }
      const result = await tool.execute(toolArgs);
      return jsonRpcSuccess(id, result);
    }

    case 'resources/list':
      return jsonRpcSuccess(id, {
        resources: [
          {
            uri: 'mcp://server-card.json',
            name: 'MCP Server Card',
            description: 'SEP-1649 server card metadata for The Açaí Club.',
            mimeType: 'application/json',
          },
          {
            uri: `${siteConfig.url}/llms.txt`,
            name: 'llms.txt',
            description: 'Plain-text summary of menu, prices, locations, and FAQs.',
            mimeType: 'text/plain',
          },
        ],
      });

    case 'resources/read': {
      const uri = typeof params.uri === 'string' ? params.uri : '';
      if (uri === 'mcp://server-card.json') {
        return jsonRpcSuccess(id, {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(MCP_SERVER_CARD, null, 2),
            },
          ],
        });
      }
      return jsonRpcError(id, -32602, `Unknown resource URI: ${uri}`);
    }

    case 'prompts/list':
      return jsonRpcSuccess(id, { prompts: [] });

    default:
      return jsonRpcError(id, -32601, `Method not found: ${method}`);
  }
}

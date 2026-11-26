import { NextResponse } from 'next/server';
import { MCP_SERVER_CARD } from '@/lib/mcp-server';

export async function GET() {
  return NextResponse.json(MCP_SERVER_CARD, {
    headers: {
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

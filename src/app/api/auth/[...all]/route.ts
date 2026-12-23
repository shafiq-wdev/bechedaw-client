import { toNextJsHandler } from 'better-auth/next-js';
import { getAuth } from '@/lib/auth/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function handlers() {
  const auth = await getAuth();
  return toNextJsHandler(auth);
}

export async function GET(request: Request): Promise<Response> {
  return (await handlers()).GET(request);
}

export async function POST(request: Request): Promise<Response> {
  return (await handlers()).POST(request);
}

export async function PATCH(request: Request): Promise<Response> {
  return (await handlers()).PATCH(request);
}

export async function PUT(request: Request): Promise<Response> {
  return (await handlers()).PUT(request);
}

export async function DELETE(request: Request): Promise<Response> {
  return (await handlers()).DELETE(request);
}

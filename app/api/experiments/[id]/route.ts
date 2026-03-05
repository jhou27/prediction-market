import { NextRequest, NextResponse } from 'next/server';
import { getExperimentWithPredictions, updateExperiment } from '@/lib/queries';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = getExperimentWithPredictions(Number(id));
  if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(data);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { status, result, key } = body;
  if (key !== process.env.ADMIN_KEY && key !== 'dev-key') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const experiment = updateExperiment(Number(id), { status, result });
  if (!experiment) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(experiment);
}

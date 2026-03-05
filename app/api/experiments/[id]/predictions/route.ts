import { NextRequest, NextResponse } from 'next/server';
import { createPrediction, getExperimentById } from '@/lib/queries';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const expId = Number(id);
  const experiment = getExperimentById(expId);
  if (!experiment) return NextResponse.json({ error: 'Experiment not found' }, { status: 404 });

  const body = await req.json();
  const { handle, probability, reasoning } = body;
  if (!handle || probability == null) {
    return NextResponse.json({ error: 'handle and probability are required' }, { status: 400 });
  }
  if (typeof probability !== 'number' || probability < 0 || probability > 100) {
    return NextResponse.json({ error: 'probability must be 0–100' }, { status: 400 });
  }

  const prediction = createPrediction({ experiment_id: expId, handle, probability, reasoning });
  return NextResponse.json(prediction, { status: 201 });
}

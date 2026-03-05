import { NextRequest, NextResponse } from 'next/server';
import { getAllExperimentsWithStats, createExperiment } from '@/lib/queries';

export async function GET() {
  const experiments = getAllExperimentsWithStats();
  return NextResponse.json(experiments);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, description, generator_model, receiver_model, target_behavior } = body;
  if (!title || !description || !generator_model || !receiver_model || !target_behavior) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  const experiment = createExperiment({ title, description, generator_model, receiver_model, target_behavior });
  return NextResponse.json(experiment, { status: 201 });
}

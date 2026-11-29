import type { NextRequest } from 'next/server';
import { finishOAuth } from '../../social-oauth';

export function POST(request: NextRequest) {
  return finishOAuth(request, 'apple');
}

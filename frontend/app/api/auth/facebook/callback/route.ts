import type { NextRequest } from 'next/server';
import { finishOAuth } from '../../social-oauth';

export function GET(request: NextRequest) {
  return finishOAuth(request, 'facebook');
}

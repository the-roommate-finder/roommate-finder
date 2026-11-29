import type { NextRequest } from 'next/server';
import { startOAuth } from '../social-oauth';

export function POST(request: NextRequest) {
  return startOAuth(request, 'facebook');
}

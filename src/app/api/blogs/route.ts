import { NextRequest, NextResponse } from 'next/server';

const BASE_URL = 'https://blog.ritapi.io/api/blogs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = searchParams.get('page') ?? '1';
  const perpage = searchParams.get('perpage') ?? '10';
  const title = searchParams.get('title') ?? '';
  const lang = searchParams.get('lang') ?? '';
  const writer = searchParams.get('writer') ?? '';

  const url = new URL(BASE_URL);
  url.searchParams.set('page', page);
  url.searchParams.set('perpage', perpage);
  if (title) url.searchParams.set('title', title);
  if (lang) url.searchParams.set('lang', lang);
  if (writer) url.searchParams.set('writer', writer);

  try {
    const res = await fetch(url.toString(), { next: { revalidate: 300 } });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to fetch blogs' }, { status: 500 });
  }
}



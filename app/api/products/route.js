import { NextResponse } from 'next/server';
import { getProducts } from '@/lib/airtable';

export async function GET() {
  try {
    const products = await getProducts();
    const pat = process.env.AIRTABLE_PAT;
    const baseId = process.env.AIRTABLE_BASE_ID;
    const isMockMode = !pat || pat === 'pat_your_personal_access_token_here' || !baseId || baseId === 'app_your_base_id_here';

    return NextResponse.json({
      products,
      isMockMode
    });
  } catch (error) {
    console.error('Error fetching products inside API route:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

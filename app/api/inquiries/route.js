import { NextResponse } from 'next/server';
import { getInquiries, createInquiry, updateInquiryStatus } from '@/lib/airtable';
import { sendInquiryEmails } from '@/lib/email';

/**
 * GET: Retrieve all inquiries (Admin view)
 */
export async function GET() {
  try {
    const inquiries = await getInquiries();
    return NextResponse.json(inquiries);
  } catch (error) {
    console.error('Error fetching inquiries:', error);
    return NextResponse.json({ error: 'Failed to fetch inquiries' }, { status: 500 });
  }
}

/**
 * POST: Submit a new inquiry & send emails
 */
export async function POST(request) {
  try {
    const { ClientName, ClientEmail, Message, ProductId } = await request.json();

    if (!ClientName || !ClientEmail || !Message || !ProductId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Save to Airtable (or file-based DB in mock mode)
    const newInquiry = await createInquiry({
      ClientName,
      ClientEmail,
      Message,
      ProductId,
    });

    // 2. Trigger Gmail Notification via Nodemailer
    const emailResult = await sendInquiryEmails({
      ClientName,
      ClientEmail,
      Message,
      ProductName: newInquiry.ProductName,
      InquiryId: newInquiry.id,
    });

    return NextResponse.json({
      success: true,
      inquiry: newInquiry,
      email: emailResult,
    });
  } catch (error) {
    console.error('Error creating inquiry:', error);
    return NextResponse.json({ error: error.message || 'Failed to submit inquiry' }, { status: 500 });
  }
}

/**
 * PATCH: Update an inquiry's status (Dynamic Data Action)
 */
export async function PATCH(request) {
  try {
    const { id, Status } = await request.json();

    if (!id || !Status) {
      return NextResponse.json({ error: 'Missing inquiry ID or new Status' }, { status: 400 });
    }

    const updatedInquiry = await updateInquiryStatus(id, Status);
    return NextResponse.json({ success: true, inquiry: updatedInquiry });
  } catch (error) {
    console.error(`Error updating inquiry ID ${id}:`, error);
    return NextResponse.json({ error: error.message || 'Failed to update inquiry status' }, { status: 500 });
  }
}

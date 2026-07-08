import { NextRequest, NextResponse } from 'next/server';
import { issueSignedToken, presignUrl, put } from '@vercel/blob';
import { prisma } from '@/lib/prisma';
import { randomUUID } from 'crypto'; 

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const file = formData.get('file') as File | null;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    let blobUrl: string | null = null;
    let blobPath: string | null = null;
    let fileName: string | null = null;
    let fileType: string | null = null;
    let fileSize: number | null = null;

    
    if (file) {
        // Add GUID to filename
      const fileExtension = file.name.split('.').pop();
      const baseName = file.name.replace(`.${fileExtension}`, '');
      const guid = randomUUID();

      const newFileName = `${baseName}-${guid}.${fileExtension}`;
      blobPath = `logs/${newFileName}`

      const blob = await put(blobPath, file, {
        access: 'private',
        token: process.env.BLOB_READ_WRITE_TOKEN,
        addRandomSuffix: false,
      });

      blobUrl = blob.url;
      fileName = fileName;
      fileType = file.type;
      fileSize = file.size;
    }

    const ticket = await prisma.ticket.create({
      data: {
        title,
        description: description || undefined,
        blobId: blobPath,
        blobUrl,
        fileName,
        fileType,
        fileSize,
      },
    });

    return NextResponse.json(ticket, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const tickets = await prisma.ticket.findMany({
      orderBy: { createdAt: 'desc' },
    });

//     // 1. Issue ONE token that covers the entire logs/ folder prefix.
//     const folderToken = await issueSignedToken({
//         pathname: '*', 
//         operations: ['get'], 
//         validUntil: Date.now() + 60 * 60 * 1000, // Token valid for 1 hour
//     });

//   // Generate signed URLs for private blobs
//     const ticketsWithUrls = await Promise.all(
//         tickets.map(async (ticket: any) => {
//         if (ticket.blobId) {
//             try {

//             // ENSURE PATH SANITIZATION:
//             // If ticket.blobId is just "file.txt", we prepend "logs/" to match the token boundary.
//             // If it's already "logs/file.txt", we keep it as-is.
//             const cleanPathname = ticket.blobId.startsWith('logs/') 
//                 ? ticket.blobId 
//                 : `logs/${ticket.blobId}`;

//             const { presignedUrl } = await presignUrl(folderToken, {
//                 pathname: cleanPathname, // Must match or start with the token's pathname restriction
//                 operation: 'get',
//                 access: 'private',
//                 validUntil: Date.now() + 15 * 60 * 1000, // Individual links last 15 minutes
//             });

//             console.log(presignedUrl);

//             return { ...ticket, presignedUrl };
//             } catch (e) {
//             console.error(`Signing failed for blob ${ticket.blobId}:`, e);
//             return { ...ticket, presignedUrl: null };
//             }
//         }
//         return ticket;
//         })
//     );

    return Response.json(tickets);

  } catch (error: any) {
    console.error(error);
    return Response.json({ error: 'Failed to fetch tickets because: ' + error.message }, { status: 500 });
  }
}
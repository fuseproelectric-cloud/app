import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateInspectionPdf } from "@/server/services/pdf";
import { uploadFile } from "@/lib/storage";
import { db } from "@/server/db";
import { nanoid } from "nanoid";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ inspectionId: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { inspectionId } = await params;
  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";

  const pdf = await generateInspectionPdf(inspectionId, baseUrl);
  const key = `pdfs/${inspectionId}/${nanoid()}.pdf`;
  const pdfUrl = await uploadFile(key, pdf, "application/pdf");

  await db.inspection.update({
    where: { id: inspectionId },
    data: { pdfUrl },
  });

  // Convert Buffer to Uint8Array for NextResponse compatibility
  const body = new Uint8Array(pdf);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="inspection-${inspectionId}.pdf"`,
    },
  });
}

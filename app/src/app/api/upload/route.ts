import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadFile } from "@/lib/storage";
import { db } from "@/server/db";
import { nanoid } from "nanoid";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const checkItemId = formData.get("checkItemId") as string | null;
  const localId = formData.get("localId") as string | null;

  if (!file || !checkItemId) {
    return NextResponse.json({ error: "Missing file or checkItemId" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const ext = file.name.split(".").pop() ?? "jpg";
  const key = `photos/${checkItemId}/${nanoid()}.${ext}`;

  const fileUrl = await uploadFile(key, buffer, file.type || "image/jpeg");

  const photo = await db.photo.create({
    data: { checkItemId, fileUrl },
  });

  return NextResponse.json({ photo, localId });
}

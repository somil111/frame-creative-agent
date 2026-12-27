import { NextRequest } from "next/server";

import { getFalClient } from "@/lib/fal-client";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();

    const file = form.get("file");

    if (!(file instanceof File)) {
      return Response.json(
        { error: "Select an image." },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      return Response.json(
        {
          error:
            "Only PNG, JPEG and WebP are supported.",
        },
        { status: 400 }
      );
    }

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      return Response.json(
        { error: "Image must be under 5 MB." },
        { status: 400 }
      );
    }

    const fal = getFalClient();

    const url = await fal.storage.upload(file);

    return Response.json({ url });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Upload failed.",
      },
      { status: 500 }
    );
  }
}
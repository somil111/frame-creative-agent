import { getFalClient } from "@/lib/fal-client";

export async function POST(req: Request) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: "Request must contain valid JSON." },
      { status: 400 }
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("prompt" in body) ||
    typeof body.prompt !== "string" ||
    !body.prompt.trim() ||
    body.prompt.length > 4000
  ) {
    return Response.json(
      { error: "Enter a prompt of up to 4000 characters." },
      { status: 400 }
    );
  }

  try {
    const fal = getFalClient();

    const result = await fal.subscribe(
      "fal-ai/flux/schnell",
      {
        input: {
          prompt: body.prompt.trim(),
          image_size: "landscape_4_3",
          num_images: 1,
        },
      }
    );

    const data = result.data as {
      images?: { url?: string }[];
    };

    const imageUrl = data.images?.[0]?.url;

    if (!imageUrl) {
      return Response.json(
        { error: "fal returned no image." },
        { status: 502 }
      );
    }

    return Response.json({ imageUrl });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "FAL_KEY is missing."
    ) {
      return Response.json(
        { error: "FAL_KEY is missing on the server." },
        { status: 500 }
      );
    }

    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number"
        ? error.status
        : undefined;

    const messages: Record<number, string> = {
      401: "fal could not authenticate this request.",
      402: "fal reports a billing or credit issue.",
      403: "fal denied access to this model.",
      422: "fal rejected the image request.",
      429: "fal is limiting requests. Try again later.",
    };

    return Response.json(
      {
        error:
          status && messages[status]
            ? messages[status]
            : "Image generation failed" +
              (status ? " (fal HTTP " + status + ")." : "."),
      },
      { status: 502 }
    );
  }
}
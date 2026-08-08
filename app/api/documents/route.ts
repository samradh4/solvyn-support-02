export const runtime = "nodejs";

export async function GET() {
  return Response.json({ documents: [] });
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return Response.json({ error: "A document is required" }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return Response.json({ error: "Documents must be 10 MB or smaller" }, { status: 400 });
    }

    return Response.json(
      {
        document: {
          id: crypto.randomUUID(),
          name: file.name,
          contentType: file.type || "application/octet-stream",
          size: file.size,
          status: "ready",
          createdAt: new Date().toISOString(),
        },
        demo: true,
      },
      { status: 201 },
    );
  } catch {
    return Response.json({ error: "Unable to process document" }, { status: 500 });
  }
}

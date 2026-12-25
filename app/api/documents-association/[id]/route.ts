import { servirDocument } from "@/lib/coffre/servir";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return servirDocument("organisation", id, new URL(request.url));
}

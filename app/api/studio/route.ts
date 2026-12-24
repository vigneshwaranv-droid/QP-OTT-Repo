import handler from "../../../lib/studio-handler.cjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LegacyRequest = {
  url: string;
  method: string;
  headers: Record<string, string>;
  socket: { remoteAddress?: string };
  body?: string;
  [Symbol.asyncIterator](): AsyncIterator<Buffer>;
};

type LegacyResponse = {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body?: string | Buffer): void;
};

async function dispatch(request: Request) {
  const headers = Object.fromEntries(request.headers.entries());
  const requestBody =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.text();

  const legacyRequest: LegacyRequest = {
    url: request.url,
    method: request.method,
    headers,
    socket: { remoteAddress: headers["x-forwarded-for"] },
    body: requestBody,
    async *[Symbol.asyncIterator]() {},
  };
  const responseHeaders = new Headers();
  let responseBody: string | ArrayBuffer | undefined;
  const legacyResponse: LegacyResponse = {
    statusCode: 200,
    setHeader(name, value) {
      responseHeaders.set(name, value);
    },
    end(body) {
      if (Buffer.isBuffer(body)) {
        const bytes = new Uint8Array(body.byteLength);
        bytes.set(body);
        responseBody = bytes.buffer;
      } else {
        responseBody = body;
      }
    },
  };

  await handler(legacyRequest, legacyResponse);
  const body: BodyInit | null = responseBody ?? null;
  return new Response(body, {
    status: legacyResponse.statusCode,
    headers: responseHeaders,
  });
}

export const GET = dispatch;
export const POST = dispatch;
export const PUT = dispatch;
export const DELETE = dispatch;

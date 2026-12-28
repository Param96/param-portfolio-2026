// A stand-in for Backblaze B2's S3 door. It works out every signature again by itself (AWS Signature v4), refuses anything
// unsigned, late or changed, answers CORS questions, and hides files on delete as B2 does.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const PRETEND = { B2_ENDPOINT: "https://s3.eu-central-003.backblazeb2.com", B2_REGION: "eu-central-003", B2_BUCKET: "pretend-bucket", B2_ACCESS_KEY_ID: "003pretendpretend0000000001", B2_SECRET_ACCESS_KEY: "K003pretend-secret" };
const strict = (text: string) => encodeURIComponent(text).replace(/[!'()*]/g, (one) => `%${one.charCodeAt(0).toString(16).toUpperCase()}`);
const hmac = (key: string | Buffer, text: string) => createHmac("sha256", key).update(text).digest();

export function fakeB2({ origins = [] as string[], isPublic = false } = {}) {
  const versions = new Map<string, { data: Buffer | null; type: string }[]>(), now = (key: string) => versions.get(key)?.at(-1)?.data ?? null, seen: string[] = [];
  const signed = (request: Request, url: URL) => {
    const query = url.searchParams, inQuery = query.has("X-Amz-Signature"), header = /^AWS4-HMAC-SHA256 Credential=([^,]+), SignedHeaders=([^,]+), Signature=([0-9a-f]{64})$/.exec(request.headers.get("authorization") ?? "");
    const [credential, names, signature] = inQuery ? [query.get("X-Amz-Credential")!, query.get("X-Amz-SignedHeaders")!, query.get("X-Amz-Signature")!] : header ? header.slice(1) : [];
    if (!credential) return false;
    const [id, day, region, service] = credential.split("/"), at = inQuery ? query.get("X-Amz-Date")! : request.headers.get("x-amz-date")!, began = Date.parse(at.replace(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z/, "$1-$2-$3T$4:$5:$6Z"));
    if (id !== PRETEND.B2_ACCESS_KEY_ID || region !== PRETEND.B2_REGION || service !== "s3" || Date.now() > began + (inQuery ? Number(query.get("X-Amz-Expires")) : 900) * 1000) return false;
    const asked = [...query].filter(([name]) => name !== "X-Amz-Signature").map(([name, value]) => `${strict(name)}=${strict(value)}`).sort().join("&");
    const canonical = [request.method, url.pathname.split("/").map((part) => strict(decodeURIComponent(part))).join("/"), asked, ...names.split(";").map((name) => `${name}:${name === "host" ? url.host : request.headers.get(name) ?? ""}`), "", names, inQuery ? "UNSIGNED-PAYLOAD" : request.headers.get("x-amz-content-sha256")].join("\n");
    const key = ["aws4_request"].reduce((sum, part) => hmac(sum, part), [day, region, service].reduce<Buffer | string>((sum, part) => hmac(sum, part), `AWS4${PRETEND.B2_SECRET_ACCESS_KEY}`) as Buffer);
    return timingSafeEqual(hmac(key, `AWS4-HMAC-SHA256\n${at}\n${credential.split("/").slice(1).join("/")}\n${createHash("sha256").update(canonical).digest("hex")}`), Buffer.from(signature, "hex"));
  };
  const answer = async (request: Request): Promise<Response> => {
    const url = new URL(request.url), [, bucket, ...rest] = url.pathname.split("/"), key = rest.join("/"), origin = request.headers.get("origin"), cors: Record<string, string> = origin && origins.includes(origin) ? { "access-control-allow-origin": origin } : {};
    if (`https://${url.host}` !== PRETEND.B2_ENDPOINT || bucket !== PRETEND.B2_BUCKET) throw new Error(`Not this bucket: ${url.origin}${url.pathname}`);
    seen.push(`${request.method} ${key}`);
    if (request.method === "OPTIONS") return cors["access-control-allow-origin"] ? new Response(null, { status: 200, headers: { ...cors, "access-control-allow-methods": "PUT", "access-control-allow-headers": "content-type" } }) : new Response("", { status: 403 });
    if (!(isPublic && request.method === "GET") && !signed(request, url)) return new Response("<Error/>", { status: 403, headers: cors });
    if (request.method === "PUT") { versions.set(key, [...(versions.get(key) ?? []), { data: Buffer.from(await request.arrayBuffer()), type: request.headers.get("content-type") ?? "" }]); return new Response(null, { status: 200, headers: cors }); }
    if (request.method === "DELETE") { versions.set(key, [...(versions.get(key) ?? []), { data: null, type: "" }]); return new Response(null, { status: 204, headers: { "x-amz-delete-marker": "true" } }); }
    const data = now(key), range = /^bytes=(\d+)-(\d+)$/.exec(request.headers.get("range") ?? "");
    if (!data) return new Response("<Code>NoSuchKey</Code>", { status: 404 });
    if (!range) return new Response(new Uint8Array(data), { headers: { "content-length": String(data.length) } });
    if (!data.length) return new Response("", { status: 416 });
    const part = data.subarray(Number(range[1]), Number(range[2]) + 1); return new Response(new Uint8Array(part), { status: 206, headers: { "content-range": `bytes ${range[1]}-${Number(range[1]) + part.length - 1}/${data.length}`, "content-length": String(part.length) } });
  };
  return { answer, now, seen, versions, keys: () => [...versions.keys()].filter((key) => now(key)), fetch: (async (input: Request | string, init?: RequestInit) => {
    // Next.js sends the body of a ready-made Request without its length, and B2 refuses that.
    if (input instanceof Request && input.method === "PUT") return new Response("<Code>MissingContentLength</Code>", { status: 411 });
    return answer(new Request(input, init));
  }) as typeof fetch };
}

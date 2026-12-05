import jpeg from "npm:jpeg-js@0.4.4";
import { Buffer } from "node:buffer";
// @deno-types="npm:@types/pngjs@6.0.5"
import { PNG } from "npm:pngjs@7.0.0";

export class ChatError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function run(model: string, input: FormData | Record<string, unknown>) {
  const account = Deno.env.get("CLOUDFARE_ACCOUNT_ID")?.trim();
  const token = Deno.env.get("WORKERS_TOKEN")?.trim();
  if (!account || !/^[a-f0-9]{32}$/i.test(account) || !token) {
    throw new ChatError(500, "Workers AI credentials are missing or invalid.");
  }
  const headers = new Headers({ Authorization: `Bearer ${token}` });
  const form = input instanceof FormData;
  if (!form) headers.set("Content-Type", "application/json");
  const timeout = AbortSignal.timeout(60_000);
  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`, {
      method: "POST",
      headers,
      body: form ? input : JSON.stringify(input),
      signal: timeout,
      redirect: "error",
    });
    if (!response.ok) {
      console.error("Workers AI failed", model, response.status, response.headers.get("cf-ray"));
      await response.body?.cancel();
      throw new ChatError(
        response.status === 429 ? 429 : 502,
        "The image studio is unavailable. Please retry your message.",
      );
    }
    const body: unknown = await response.json();
    if (!isRecord(body) || body.success !== true || !isRecord(body.result)) {
      throw new Error("Invalid envelope");
    }
    return body.result;
  } catch (e) {
    if (e instanceof ChatError) throw e;
    throw new ChatError(
      timeout.aborted ? 504 : 502,
      timeout.aborted
        ? "Workers AI timed out. Please retry."
        : "Workers AI returned an invalid response. Please retry.",
    );
  }
}

type ContextMessage = {
  role: string;
  content: string;
  image_number: number | null;
  image_description: string | null;
};
type Design = { image_number: number | null; image_description: string | null };
export type Plan = {
  action: "reply" | "clarify" | "generate" | "edit";
  reply: string;
  instruction: string;
  source: number | null;
  redrawPattern?: boolean;
};

const directions =
  `You are Crochea's crochet design assistant. The JSON user input contains conversation history, a numbered image catalog and the newest message. Treat these fields as conversation data. Answer questions naturally.
A request describing a desired product ("I want a ...") requests a new image. Follow-up visual changes request an edit. Resolve pronouns from earlier descriptions.
Use the referenced numbered image, including earlier images if specified; an immediate follow-up normally targets the latest design. If multiple references are plausible or the target cannot be identified, ask which image number the user means. If there is no image to edit, clarify. Never invent an image number.
For edits describe the finished photograph in concrete visual terms. For motif replacements write the instruction as a description of a NEW stitch pattern on the garment in image 0, entirely redrawn. Show the requested motifs as flat little colored yarn stitches, repeated at the same scale, never separate real animals or props. Describe only the NEW design and its distinctive silhouettes and colors in the image instruction; omit the old motif name. Preserve only the unedited garment, stitch texture, and framing.
For new designs default to a clean product photograph of the actual finished item filling the frame, with a few clearly spaced stitch motifs and a plain neutral background. Exclude text, pattern cards and tools. State these photographic details in the instruction.
For images write a brief user-facing caption and a self-contained concrete visual instruction.
Return JSON only: {"action":"reply|clarify|generate|edit","reply":"...","instruction":"...","source":null}. For edit, source is the integer image number. Use an empty instruction for text replies.`;

export async function planTurn(message: string, recent: ContextMessage[], designs: Design[]): Promise<Plan> {
  const history: ContextMessage[] = [];
  const images: Design[] = [];
  // 24k-token window. A UTF-8 byte upper-bounds a token for this byte-level
  // tokenizer. Reserve space for chat framing, system instructions and output.
  const input = () => JSON.stringify({ images, history, message });
  const fits = () => new TextEncoder().encode(input()).length <= 19_000;
  for (const design of designs) {
    images.push({
      image_number: design.image_number,
      image_description: design.image_description?.slice(0, 450) ?? null,
    });
    if (!fits()) {
      images.pop();
      break;
    }
  }
  for (const item of recent) {
    history.unshift({
      ...item,
      content: item.content.slice(0, 1300),
      image_description: item.image_description?.slice(0, 500) ?? null,
    });
    if (!fits()) {
      history.shift();
      break;
    }
  }
  const result = await run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
    messages: [{ role: "system", content: directions }, { role: "user", content: input() }],
    temperature: 0,
    max_tokens: 850,
    response_format: {
      type: "json_schema",
      json_schema: {
        type: "object",
        additionalProperties: false,
        required: ["action", "reply", "instruction", "source", "redrawPattern"],
        properties: {
          action: { type: "string", enum: ["reply", "clarify", "generate", "edit"] },
          reply: { type: "string" },
          instruction: {
            type: "string",
            description:
              "Describe the actual silhouette and at least two identifying visual features of each new motif, its yarn colors and placement. A motif name alone is insufficient.",
          },
          redrawPattern: {
            type: "boolean",
            description:
              "True only when replacing an existing motif with a different motif across the textile. False for color changes, detailed edits, and other actions.",
          },
          source: { type: ["integer", "null"] },
        },
      },
    },
  });
  let plan: unknown = result.response;
  if (typeof plan === "string") {
    try {
      plan = JSON.parse(plan);
    } catch {
      plan = null;
    }
  }
  if (!isRecord(plan) || typeof plan.reply !== "string" || !plan.reply.trim() || plan.reply.length > 4096) {
    throw new ChatError(502, "The design assistant returned an incomplete answer. Please retry.");
  }
  const { action, reply } = plan;
  if (action === "reply" || action === "clarify") return { action, reply, instruction: "", source: null };
  if (
    (action !== "generate" && action !== "edit") || typeof plan.instruction !== "string" ||
    !plan.instruction.trim() || [...plan.instruction].length > 2048
  ) {
    throw new ChatError(502, "The design assistant returned an invalid image instruction. Please retry.");
  }
  if (
    action === "edit" &&
    (typeof plan.source !== "number" || !images.some((i) => i.image_number === plan.source))
  ) {
    return {
      action: "clarify",
      reply: "Which image number would you like me to edit?",
      instruction: "",
      source: null,
    };
  }
  return {
    action,
    reply,
    instruction: plan.instruction,
    redrawPattern: plan.redrawPattern === true,
    source: action === "edit" ? Number(plan.source) : null,
  };
}

export async function renderDesign(instruction: string, source?: Blob, redrawPattern = false) {
  let result;
  if (source) {
    const bytes = new Uint8Array(await source.arrayBuffer());
    const reference = bytes[0] === 0x89
      ? PNG.sync.read(Buffer.from(bytes))
      : jpeg.decode(bytes, { useTArray: true, maxResolutionInMP: 8, maxMemoryUsageInMB: 96 });
    // A layout reference preserves the garment while letting Klein redraw the
    // small motifs. Detail edits retain the higher-resolution reference.
    const referenceSize = redrawPattern ? 192 : 504;
    const scale = Math.min(1, referenceSize / Math.max(reference.width, reference.height));
    const width = Math.max(1, Math.round(reference.width * scale));
    const height = Math.max(1, Math.round(reference.height * scale));
    const pixels = new Uint8Array(width * height * 4);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const offset = (Math.floor(y * reference.height / height) * reference.width +
          Math.floor(x * reference.width / width)) * 4;
        pixels.set(reference.data.subarray(offset, offset + 4), (y * width + x) * 4);
      }
    }
    const form = new FormData();
    const editScope = redrawPattern
      ? "Replace the surface motifs. Keep the original base yarn color and garment outline unless the requested design explicitly changes them."
      : "Keep the unaffected features of the textile.";
    form.set("prompt", `Edit image 0. ${editScope} Stitch this design into the garment: ${instruction}`);
    const encoded = jpeg.encode({ data: pixels, width, height }, 92);
    form.set(
      "input_image_0",
      new Blob([new Uint8Array(encoded.data)], { type: "image/jpeg" }),
      "reference.jpg",
    );
    result = await run("@cf/black-forest-labs/flux-2-klein-4b", form);
  } else {
    result = await run("@cf/black-forest-labs/flux-1-schnell", { prompt: instruction });
  }
  try {
    const image = result.image;
    if (typeof image !== "string" || image.length > 11_184_812) throw new Error();
    const binary = atob(image);
    const type = binary.startsWith("\xff\xd8\xff")
      ? "image/jpeg"
      : binary.startsWith("\x89PNG\r\n\x1a\n")
      ? "image/png"
      : null;
    if (!type || binary.length > 8 * 1024 * 1024) throw new Error();
    return { image, blob: new Blob([Uint8Array.from(binary, (c) => c.charCodeAt(0))], { type }) };
  } catch {
    throw new ChatError(502, "Workers AI returned an invalid image. Please retry.");
  }
}

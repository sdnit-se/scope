export interface Read { head: Record<string, string>; text?: string; parts?: Read[] }

export function read(raw: string): Read {
  const [, top, body = ""] = raw.match(/^([^]*?)\r?\n\r?\n([^]*)$/) ?? [raw, raw]
  const head: Record<string, string> = {}
  for (const line of top.replace(/\r?\n[ \t]+/g, " ").split(/\r?\n/)) { const [, name, value] = line.match(/^([^:]+):\s*(.*)$/) ?? []; if (name) head[name.toLowerCase()] = name.toLowerCase() in head ? `${head[name.toLowerCase()]}\n${value}` : value }
  const type = head["content-type"] ?? "text/plain", [, edge] = type.match(/boundary="?([^";]+)"?/i) ?? []
  if (edge) return { head: { ...head, "content-type": type.replace(edge, "…") }, parts: body.split(new RegExp(`\\r?\\n?--${edge.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:--)?[ \\t]*\\r?\\n?`)).slice(1, -1).map(read) }
  const how = (head["content-transfer-encoding"] ?? "").toLowerCase()
  const bytes = how === "base64" ? Buffer.from(body, "base64") : how === "quoted-printable" ? Buffer.from(body.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))), "latin1") : Buffer.from(body)
  return { head, text: /^text\//.test(type) ? bytes.toString("utf8").replace(/\r\n/g, "\n").trimEnd() : bytes.toString("base64") }
}
export const words = (one: Read): string => [...Object.entries(one.head).map(([name, value]) => `${name}: ${value}`), one.text ?? "", ...(one.parts ?? []).map(words)].join("\n")

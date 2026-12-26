#!/usr/bin/env bun
// The agents' door of the Scope that `start` has, as a client of the newest version speaks to it.
//
//     ./start company -- stand/agents/door.ts scope_types '{"names":["find"]}'     what one tool answers, as the owner's agent
import { by_hand } from "../day/scope.ts"

const META = { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {} }

/** Speaks with this key. `say` gives the whole answer as it came, and `tool` the text that a tool gave, with whether it was a refusal. */
export const door = (key: string) => {
  const say = async (method: string, params: { name?: string; arguments?: object } = {}) => {
    const headers = { authorization: `Bearer ${key}`, "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2026-07-28", "mcp-method": method, ...(params.name && { "mcp-name": params.name }) }
    return (await fetch(`${process.env.SCOPE_SERVER}/mcp`, { method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: META } }) })).text()
  }
  const tool = async (name: string, input: object) => {
    const said = JSON.parse(await say("tools/call", { name, arguments: input }))
    if (!said.result) throw new Error(JSON.stringify(said.error))
    return { text: said.result.content[0].text as string, refused: said.result.isError as boolean }
  }
  return { say, tool }
}

if (import.meta.main) {
  const key = await by_hand("key", "door", process.env.ROLE ?? "owner")
  try { console.log((await door(key).tool(process.argv[2]!, JSON.parse(process.argv[3] ?? "{}"))).text) } finally { await by_hand("key", "end", "door") }
}

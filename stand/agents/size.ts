#!/usr/bin/env bun
// What the agents' door costs an agent to read, in the invented company that `start` has: characters, and tokens at some 3.6 characters each for
// TypeScript and English.
//
//     ./start company -- stand/agents/size.ts
import { by_hand } from "../day/scope.ts"
import { door } from "./door.ts"

const key = await by_hand("key", "size", "owner"), { say, tool: asked } = door(key)
const tool = async (name: string, input: object) => (await asked(name, input)).text
const show = (name: string, text: string) => console.log(`${name.padEnd(44)} ${`${text.length}`.padStart(7)} characters, about ${Math.round(text.length / 3.6)} tokens`)
try {
  show("server/discover", await say("server/discover"))
  show("tools/list", await say("tools/list"))
  const index = await tool("scope_types", {})
  show("scope_types: the list with a line each", index)
  show("scope_types: everything", await tool("scope_types", { names: ["*"] }))
  for (const names of [["find"], ["company"], ["find", "company"], ["find", "change", "company", "person", "note"], ...process.argv.slice(2).map((one) => one.split(","))]) show(`scope_types: ${names.join(" + ")}`, await tool("scope_types", { names }))
  const [does, kinds] = index.split("Kinds of record:").map((part) => part.split("\n").filter((line) => /^[a-z_.]+: /.test(line)).length)
  console.log(`${does} operations and ${kinds} kinds in the list`)
  for (const words of ["send mail", "undo", "amount"]) show(`scope_types: the words "${words}"`, await tool("scope_types", { words }))
  // A note as long as a mail with what it answers below it.
  const long = { kind: "note", id: crypto.randomUUID(), make: true, set: { heading: "Size", body: "Vi gick igenom läget och kom överens om nästa steg. ".repeat(60) } }
  const made = JSON.parse(await tool("scope_do", { steps: [{ do: "change", with: { changes: [long] } }] })).id
  const notes = { steps: [{ do: "find", with: { kind: "note", fields: ["heading", "body"], order: ["-at"], limit: 10 } }] }
  show("scope_do: ten notes, one of them long", await tool("scope_do", notes))
  show("scope_do: the same, whole", await tool("scope_do", { ...notes, whole: true }))
  await tool("scope_do", { steps: [{ do: "undo", with: { call: made } }] })
  show("scope_do: a refusal", await tool("scope_do", { steps: [{ do: "fin", with: {} }] }))
} finally { await by_hand("key", "end", "size") }

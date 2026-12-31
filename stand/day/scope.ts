const { SCOPE: program } = process.env

export async function by_hand(...words: string[]): Promise<string> {
  const it = Bun.spawn([program!, ...words], { env: { ...process.env, LD_PRELOAD: process.env.MOVER }, stdout: "pipe", stderr: "pipe" })
  const [said, sorry] = await Promise.all([new Response(it.stdout).text(), new Response(it.stderr).text()])
  if (await it.exited) throw new Error(`scope ${words.join(" ")}: ${sorry.slice(-600)}`)
  return said.trim()
}

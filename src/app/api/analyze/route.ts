import { analyzeWorkspace } from "@/lib/pilotdeck/analysis"
import { workspaceInputSchema } from "@/lib/pilotdeck/types"

export async function POST(request: Request) {
  try {
    const json = await request.json()
    const parsed = workspaceInputSchema.safeParse(json)

    if (!parsed.success) {
      return Response.json(
        {
          error: "Invalid workspace input",
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      )
    }

    const analysis = analyzeWorkspace(parsed.data)
    return Response.json(analysis)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to analyze the workspace."
    const status = message.startsWith("Unknown scenario pack") ? 400 : 500

    return Response.json(
      {
        error: message,
      },
      { status }
    )
  }
}

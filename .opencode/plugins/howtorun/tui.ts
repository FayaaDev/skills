import { Plugin } from "@opencode/plugin/tui"

export default Plugin.define({
  id: "howtorun",
  setup(context) {
    context.keymap.layer(() => ({
      mode: "global",
      commands: [{
        id: "howtorun.show",
        title: "How to run",
        slash: { name: "howtorun" },
        run: () => context.ui.dialog.alert({
          title: "Skills",
          message: `Development requires Bun 1.4+. From the repository root:
bun install
bun run verify

Install a skill and see its usage in README.md.
The bundled marketplace runners require Node.js 18+ and network access.`,
        }),
      }],
    }))
  },
})

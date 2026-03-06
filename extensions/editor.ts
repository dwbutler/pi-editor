/**
 * Editor Extension
 *
 * Opens files in $VISUAL / $EDITOR from within pi.
 *
 * Command:
 *   /edit <path>  - Open file in your preferred editor
 */

import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { spawnSync } from "node:child_process";
import * as path from "node:path";
import * as fs from "node:fs";

export default function (pi: ExtensionAPI) {
  pi.registerCommand("edit", {
    description: "Open a file in $VISUAL or $EDITOR",
    handler: async (args, ctx) => {
      const filePath = args?.trim();
      if (!filePath) {
        ctx.ui.notify("Usage: /edit <path>", "error");
        return;
      }

      const editor = process.env.VISUAL || process.env.EDITOR || "vi";
      const resolved = path.resolve(ctx.cwd, filePath.replace(/^@/, ""));

      if (!fs.existsSync(resolved)) {
        const create = await ctx.ui.confirm("File not found", `Create ${resolved}?`);
        if (!create) return;
      }

      ctx.ui.notify(`Opening in ${editor}...`, "info");

      // Spawn editor attached to the terminal's stdio so it takes over the screen
      const result = spawnSync(editor, [resolved], {
        stdio: "inherit",
        cwd: ctx.cwd,
      });

      if (result.status !== 0) {
        ctx.ui.notify(`Editor exited with code ${result.status}`, "error");
      }
    },
  });
}

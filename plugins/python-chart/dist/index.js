// Runs ```python chart code blocks when the site builds and shows the Matplotlib figure
// in their place. Other ```python blocks stay as code.
// A chart that fails stops the build on GitHub; elsewhere the page shows the error.

import { execFile } from "node:child_process"
import { fileURLToPath } from "node:url"

const RUNNER = fileURLToPath(new URL("./run.py", import.meta.url))

const run = (code) =>
  new Promise((resolve, reject) => {
    const child = execFile(
      process.env.PYTHON ?? "python",
      [RUNNER],
      { timeout: 60_000, maxBuffer: 50 * 1024 * 1024, env: { ...process.env, PYTHONUTF8: "1" } },
      (error, stdout, stderr) => {
        if (!error) return resolve(JSON.parse(stdout))
        reject(new Error(stderr.trim().split("\n").at(-1) || error.message))
      },
    )
    child.stdin.on("error", () => {}) // Python missing or stopped early; reported above
    child.stdin.end(code)
  })

const toCharts = () => async (tree, file) => {
  const blocks = []
  const walk = (node) => {
    if (node.type === "code" && node.lang === "python" && node.meta?.trim() === "chart") {
      blocks.push(node)
    }
    node.children?.forEach(walk)
  }
  walk(tree)

  for (const node of blocks) {
    const line = node.position?.start.line
    let children
    try {
      const { svg, alt } = await run(node.value)
      const url = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
      children = [{ type: "image", url, alt }]
    } catch (error) {
      if (process.env.CI) {
        throw new Error(`Python chart in ${file.path}, line ${line}: ${error.message}`)
      }
      console.warn(`Warning: Python chart in ${file.path}, line ${line}: ${error.message}`)
      children = [{ type: "text", value: `Chart error: ${error.message}` }]
    }
    node.type = "paragraph"
    node.children = children
    node.data = { hName: "div", hProperties: { className: ["python-chart"] } }
    delete node.value
    delete node.lang
    delete node.meta
  }
}

const css = `
.python-chart {
  margin: 1.5rem auto;
  padding: 0.5rem;
  border: 1px solid var(--lightgray);
  border-radius: 8px;
  background: #fff;
  color: #2b2b2b;
}
.python-chart img {
  display: block;
  width: 100%;
  margin: 0;
}`

export const PythonChart = () => ({
  name: "PythonChart",
  markdownPlugins: () => [toCharts],
  externalResources: () => ({ css: [{ content: css, inline: true }] }),
})

export default PythonChart

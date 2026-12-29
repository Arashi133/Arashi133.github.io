// Turns ```jsxgraph code blocks into interactive diagrams (https://jsxgraph.org).
// Each block is JavaScript that can use `JXG` and `div` (the id of its own box).
// Invalid JavaScript stops the build on GitHub. Other mistakes only show in the browser.

const VERSION = "1.14.4"
const INTEGRITY = "sha384-xgNpNYS3w/uD5lMz++hhIj3x2HYxQctfJXSD/Svz6wH885PMov8V964culEHq8Js"
const CDN = `https://cdn.jsdelivr.net/npm/jsxgraph@${VERSION}/distrib`

const checkSyntax = (code, place) => {
  try {
    new Function("JXG", "div", code)
  } catch (error) {
    const message = `Diagram in ${place}: ${error.message}`
    if (process.env.CI) throw new Error(message)
    console.warn(`Warning: ${message}`)
  }
}

const toDiagrams = () => (tree, file) => {
  const walk = (node) => {
    if (node.type === "code" && node.lang === "jsxgraph") {
      const code = node.value
      checkSyntax(code, `${file.path}, line ${node.position?.start.line}`)
      node.type = "paragraph"
      node.children = [{ type: "text", value: "Interactive diagram (needs JavaScript)" }]
      node.data = { hName: "div", hProperties: { className: ["jsxgraph-box"], "data-code": code } }
      delete node.value
      delete node.lang
      delete node.meta
      return
    }
    node.children?.forEach(walk)
  }
  walk(tree)
}

// Runs in the browser.
function client(src, integrity) {
  if (window.jsxgraphReady) return
  window.jsxgraphReady = true
  let library
  let count = 0

  const load = () =>
    (library ??= new Promise((resolve, reject) => {
      const script = document.createElement("script")
      Object.assign(script, { src, integrity, crossOrigin: "anonymous" })
      script.onload = () => resolve(window.JXG)
      script.onerror = () => {
        library = undefined
        reject(new Error("could not load JSXGraph"))
      }
      document.head.append(script)
    }))

  const draw = async () => {
    const boxes = [...document.querySelectorAll("article .jsxgraph-box:not([data-drawn])")]
    if (boxes.length === 0) return
    for (const box of boxes) box.dataset.drawn = "true"

    let left = false
    const boards = []
    window.addCleanup(() => {
      left = true
      for (const board of boards) window.JXG.JSXGraph.freeBoard(board)
    })

    let JXG
    let failure
    try {
      JXG = await load()
    } catch (error) {
      failure = error
    }
    if (left) return

    for (const box of boxes) {
      try {
        if (failure) throw failure
        box.id = `jsxgraph-${++count}`
        box.textContent = ""
        box.classList.add("jxgbox")
        const before = new Set(Object.keys(JXG.boards))
        try {
          new Function("JXG", "div", box.dataset.code)(JXG, box.id)
        } finally {
          for (const id in JXG.boards) if (!before.has(id)) boards.push(JXG.boards[id])
        }
      } catch (error) {
        box.textContent = `Diagram error: ${error.message}`
      }
    }
  }

  document.addEventListener("nav", draw)
}

const css = `
.jsxgraph-box {
  width: 100%;
  max-width: 600px;
  aspect-ratio: 4 / 3;
  margin: 1.5rem auto;
  border: 1px solid var(--lightgray);
  border-radius: 8px;
  background: #fff;
  color: #2b2b2b;
  --darkgray: #4e4e4e; /* Quartz's text colour, which dark mode makes too light for white */
}
.jsxgraph-box:not(.jxgbox) {
  padding: 1rem;
  box-sizing: border-box;
}`

export const JSXGraph = () => ({
  name: "JSXGraph",
  markdownPlugins: () => [toDiagrams],
  externalResources: () => ({
    css: [{ content: `${CDN}/jsxgraph.css` }, { content: css, inline: true }],
    js: [
      {
        contentType: "inline",
        loadTime: "afterDOMReady",
        script: `(${client})(${JSON.stringify(`${CDN}/jsxgraphcore.js`)}, ${JSON.stringify(INTEGRITY)})`,
      },
    ],
  }),
})

export default JSXGraph

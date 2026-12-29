---
title: Writing math notes
---

Examples to copy into your own notes.

## Formulas

Inline math goes between single dollar signs: `$e^{i\pi} + 1 = 0$` gives $e^{i\pi} + 1 = 0$.

Larger formulas go between double dollar signs on their own lines:

```latex
$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$
```

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

## Interactive diagrams

Write [JSXGraph](https://jsxgraph.org) code in a `jsxgraph` block. `div` is the box the diagram is drawn in.

### Tangent line

Drag the point $P$ along the curve $f(x) = \sin x$.

```jsxgraph
const board = JXG.JSXGraph.initBoard(div, { boundingbox: [-7, 3, 7, -3], axis: true })
const f = board.create("functiongraph", [(x) => Math.sin(x)], { strokeWidth: 2 })
const P = board.create("glider", [1, 0.84, f], { name: "P" })
board.create("tangent", [P], { strokeColor: "#d55e00" })
board.create("text", [-6.5, -2.5, () => "slope = " + Math.cos(P.X()).toFixed(2)])
```

The code for this diagram:

````markdown
```jsxgraph
const board = JXG.JSXGraph.initBoard(div, { boundingbox: [-7, 3, 7, -3], axis: true })
const f = board.create("functiongraph", [(x) => Math.sin(x)], { strokeWidth: 2 })
const P = board.create("glider", [1, 0.84, f], { name: "P" })
board.create("tangent", [P], { strokeColor: "#d55e00" })
board.create("text", [-6.5, -2.5, () => "slope = " + Math.cos(P.X()).toFixed(2)])
```
````

### Sliders

Move the sliders to change $y = ax^2 + bx + c$.

```jsxgraph
const board = JXG.JSXGraph.initBoard(div, { boundingbox: [-6, 8, 6, -4], axis: true })
const a = board.create("slider", [[-5, 7], [-2, 7], [-2, 1, 2]], { name: "a" })
const b = board.create("slider", [[-5, 6], [-2, 6], [-4, 0, 4]], { name: "b" })
const c = board.create("slider", [[-5, 5], [-2, 5], [-3, 0, 3]], { name: "c" })
board.create("functiongraph", [(x) => a.Value() * x * x + b.Value() * x + c.Value()], { strokeWidth: 2 })
```

## Python charts

Add `chart` after `python` and the block becomes a [Matplotlib](https://matplotlib.org) figure when the site is built. A plain `python` block stays as code.

```python chart
import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(-4, 4, 801)
y = np.exp(-x**2 / 2) / np.sqrt(2 * np.pi)

bands = [(3, "#84b9f3", "99.7%"), (2, "#519ced", "95.4%"), (1, "#2370cd", "68.3%")]
fig, ax = plt.subplots()
for k, color, share in bands:
    inside = abs(x) <= k
    ax.fill_between(x[inside], y[inside], color=color, linewidth=0)
    height = -0.04 * k
    ax.annotate("", (-k, height), (k, height), arrowprops={"arrowstyle": "<->", "color": "#666666"})
    ax.text(0, height, share, ha="center", va="center",
            bbox={"facecolor": "white", "edgecolor": "none", "pad": 3})
ax.plot(x, y, color="#191919")

ax.set_title("How much of a normal distribution lies near the mean")
ax.set_xticks(range(-3, 4), ["−3σ", "−2σ", "−1σ", "mean", "1σ", "2σ", "3σ"])
ax.set_yticks([])
ax.set_ylim(-0.15, 0.42)
ax.spines["left"].set_visible(False)
```

The code for this chart:

````markdown
```python chart
import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(-4, 4, 801)
y = np.exp(-x**2 / 2) / np.sqrt(2 * np.pi)

bands = [(3, "#84b9f3", "99.7%"), (2, "#519ced", "95.4%"), (1, "#2370cd", "68.3%")]
fig, ax = plt.subplots()
for k, color, share in bands:
    inside = abs(x) <= k
    ax.fill_between(x[inside], y[inside], color=color, linewidth=0)
    height = -0.04 * k
    ax.annotate("", (-k, height), (k, height), arrowprops={"arrowstyle": "<->", "color": "#666666"})
    ax.text(0, height, share, ha="center", va="center",
            bbox={"facecolor": "white", "edgecolor": "none", "pad": 3})
ax.plot(x, y, color="#191919")

ax.set_title("How much of a normal distribution lies near the mean")
ax.set_xticks(range(-3, 4), ["−3σ", "−2σ", "−1σ", "mean", "1σ", "2σ", "3σ"])
ax.set_yticks([])
ax.set_ylim(-0.15, 0.42)
ax.spines["left"].set_visible(False)
```
````

## Flowcharts

Use a `mermaid` block for diagrams made of boxes and arrows:

```mermaid
graph LR
  A[Definition] --> B[Lemma]
  B --> C[Theorem]
  C --> D[Corollary]
```

"""Run chart code from stdin and print its figure as JSON: {"svg": ..., "alt": ...}."""

import contextlib
import io
import json
import sys

import matplotlib

matplotlib.use("svg")
import matplotlib.pyplot as plt

plt.rcParams.update(
    {
        "figure.figsize": (8, 4.5),
        "axes.spines.top": False,
        "axes.spines.right": False,
        "axes.edgecolor": "#9c9c9c",
        "axes.labelcolor": "#666666",
        "axes.titlelocation": "left",
        "axes.titleweight": "bold",
        "axes.titlepad": 14,
        "font.size": 11,
        "text.color": "#191919",
        "xtick.color": "#666666",
        "ytick.color": "#666666",
        "lines.linewidth": 2,
    }
)

# print() in a note must not end up in the JSON
with contextlib.redirect_stdout(sys.stderr):
    exec(compile(sys.stdin.read(), "chart", "exec"), {"__name__": "__main__"})

if not plt.get_fignums():
    sys.exit("the code did not draw a figure")

figure = plt.gcf()
titles = [figure.get_suptitle()]
titles += [axes.get_title(loc) for axes in figure.axes for loc in ("left", "center")]
svg = io.StringIO()
figure.savefig(svg, format="svg", bbox_inches="tight")
print(json.dumps({"svg": svg.getvalue(), "alt": ". ".join(filter(None, titles)) or "Chart"}))

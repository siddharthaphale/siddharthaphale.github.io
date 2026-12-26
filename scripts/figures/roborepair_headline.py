"""
Hero bar chart for the blog post
"Your repair loop works just as well with someone else's feedback".

Replaces the paper repo's README hero, which was generated from the first
campaign and therefore showed 89.7 vs 70.6 (+19.0pp). Every bar here comes from
the paper's primary evaluation (condition-neutral instruction, n=252 paired
initial failures, Qwen2.5-Coder-7B, five retries), transcribed from the
appendix table of held-out results:

      Resample                     68.3
      Compiled                     85.3
      Different-Label Feedback     86.1
      Dev Top-1 Template           86.1
      Direct+Compiled              21.4

Reflection is left out: it was evaluated only in an earlier study phase, and
mixing it into a single-study chart would compare across runs.

Palette, fonts and axis style match paper/figures/make_figures.py exactly, so
this figure sits beside the paper's own SVGs in the post without looking
foreign. Written transparent: the page supplies the background, and dark mode
inverts the ink with a CSS filter.

Run:  python3 scripts/figures/roborepair_headline.py
Out:  public/blog/assets/roborepair/headline.svg
"""

import os

import matplotlib as mpl

mpl.use("Agg")
import matplotlib.pyplot as plt

_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(_ROOT, "public", "blog", "assets", "roborepair")
os.makedirs(OUT, exist_ok=True)

# One fixed colour per condition, as in the paper's figures.
COLOR = {
    "resample": "#888888",   # gray
    "compiled": "#7DB0DE",   # pastel blue
    "donor": "#58AA89",      # green (other-episode feedback)
    "template": "#B7AE49",   # olive (fixed template)
    "direct": "#AD78B0",     # mauve (previous-code arms)
}
EDGE = "#3B3A38"

mpl.rcParams.update({
    "font.family": "serif",
    "font.serif": ["Times New Roman", "STIX Two Text", "STIXGeneral", "DejaVu Serif"],
    "mathtext.fontset": "stix",
    "font.size": 8,
    "axes.titlesize": 8,
    "axes.labelsize": 8,
    "xtick.labelsize": 7.5,
    "ytick.labelsize": 7.5,
    "svg.fonttype": "path",
    "svg.hashsalt": "roborepair",
    "figure.facecolor": "none",
    "axes.facecolor": "none",
    "savefig.facecolor": "none",
    "axes.spines.top": False,
    "axes.spines.right": False,
})

# bottom -> top
BARS = [
    ("direct", "Direct+Compiled (edits the failed code)", 21.4, False),
    ("resample", "Resample (no feedback)", 68.3, False),
    ("compiled", "Compiled (own failure labels)", 85.3, False),
    ("donor", "Different-Label Feedback (control)", 86.1, False),
    ("template", "Dev Top-1 Template (fixed per task)", 86.1, False),
]


def main():
    fig, ax = plt.subplots(figsize=(6.6, 3.1))
    ys = range(len(BARS))

    for y, (key, _label, value, hatched) in zip(ys, BARS, strict=True):
        ax.barh(
            y, value, color=COLOR[key], edgecolor=EDGE, linewidth=0.6, height=0.66,
            hatch="///" if hatched else None,
        )
        # Inside the bar, except on the hatched one: dark ink over hatching is
        # hard to read, and unreadable once dark mode inverts it.
        ax.text(
            value + (1.5 if hatched else -1.5), y, f"{value:.1f}", va="center",
            ha="left" if hatched else "right",
            fontsize=9, color=EDGE, fontweight="bold",
        )

    resample = next(v for k, _l, v, _h in BARS if k == "resample")
    compiled = next(v for k, _l, v, _h in BARS if k == "compiled")
    i_compiled = [k for k, _l, _v, _h in BARS].index("compiled")

    # The paired difference is +17.1pp, computed episode-by-episode on unrounded
    # values; differencing the two rounded endpoints would print +17.0. Annotate
    # the number the paper reports, not the one the bars happen to imply.
    PAIRED_DELTA = 17.1

    ax.axvline(resample, color=COLOR["resample"], linestyle="--", linewidth=1.0, zorder=0)
    # Below the bar: above it would collide with the donor bar's value label.
    ax.annotate(
        "", xy=(compiled, i_compiled - 0.42), xytext=(resample, i_compiled - 0.42),
        arrowprops={"arrowstyle": "<->", "color": EDGE, "linewidth": 0.9},
    )
    ax.text(
        (resample + compiled) / 2, i_compiled - 0.58, f"+{PAIRED_DELTA:.1f} pp",
        ha="center", va="top", fontsize=9, color=EDGE, fontweight="bold",
    )

    ax.set_yticks(list(ys))
    ax.set_yticklabels([label for _k, label, _v, _h in BARS])
    ax.set_xlim(0, 104)
    ax.set_xlabel(
        "conditional recovery@5 (%) on 252 paired robosuite/MuJoCo failures "
        "(Qwen2.5-Coder-7B)"
    )
    ax.set_title("Guidance helps; matching it to the failure adds nothing detectable",
                 fontsize=12, fontweight="bold", loc="left")
    ax.spines["left"].set_visible(False)
    ax.tick_params(axis="y", length=0)
    ax.grid(axis="x", color="#DDDDDD", linewidth=0.5)
    ax.set_axisbelow(True)

    fig.tight_layout()
    path = os.path.join(OUT, "headline.svg")
    fig.savefig(path, transparent=True, metadata={"Date": None})
    plt.close(fig)
    print(f"wrote {path}")


if __name__ == "__main__":
    main()

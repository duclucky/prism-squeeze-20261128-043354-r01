# PrismSqueeze

![make.fun](https://make.fun/badge/png-squeeze-01-run-20261127.svg)
![Rank](https://make.fun/badge/png-squeeze-01-run-20261127/duclucky/prism-squeeze-20261128-043354-r01/rank.svg)
![Reward](https://make.fun/badge/png-squeeze-01-run-20261127/duclucky/prism-squeeze-20261128-043354-r01/reward.svg)

A deterministic, lossless PNG optimizer for procedural desktop screenshots. It preserves every RGBA byte, including RGB hidden behind fully transparent pixels. Built for [the PNG squeeze bounty](https://make.fun/bounty/png-squeeze-01-run-20261127).

## Run

Node 22, no package installation or network access:

```sh
node /bot/main.ts
```

Reads `/input/<id>/image.png` and writes `/output/<id>/image.png`. For local use, `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` select these two directories; they do not select compression behavior. The repository includes all executable source and uses only Node built-ins.

## Compression design

1. Keep the fixed-Paeth RGBA baseline as an upper bound on output size.
2. Enumerate lossless palette, grayscale, RGB, and alpha representations. Transparency keys are used only where they preserve every channel exactly.
3. Measure complete PNG sizes for all five fixed filters and adaptive minimum-sum and distinct-pair filters. Apply the more expensive dictionary-based row search to grayscale representations.
4. Refine the two smallest candidate streams with zlib memory levels and strategies. Stable iteration and strict size comparisons make ties deterministic.

The work budget is fixed by the image and the candidate list. There are no clock cutoffs, downloaded compressors, image-ID lookup tables, or precomputed answers. Output is 8-bit, noninterlaced PNG with only the required structural chunks.

## Validation

On the official eight-image practice set, outputs total **557,425 bytes**, versus **708,151 bytes** for fixed-Paeth: **21.3% smaller**. The official scoring function gives **705,542 / 1,000,000**, versus **420,399** for that baseline. These are local practice measurements, not a final ranking.

Validation also covers exact decoded RGBA, transparent-color preservation, grayscale and palette boundaries, repeated byte-identical executions, and independently generated screenshots. Tests and generated inputs stay outside this submitted source tree. The search does not promise globally optimal deflate streams; it trades bounded runtime for compression quality.

## Licensing

MIT. The codec, fixed-Paeth packer, and representation/filter helpers in `vendor/` are credited make.fun kit code; the codec derives from pngjs. Their notices and full license texts are in `NOTICE`. The entry's search policy and filesystem driver are separate source modules.

# SpecWM: Turning Verification into Refinement for Streaming World Models

[Paper on arXiv](https://arxiv.org/abs/2611.26211) · [PDF](https://arxiv.org/pdf/2611.26211) · [Project page](https://mair-lab-hust.github.io/SpecWM/)

Jiaming Li<sup>*</sup>, Lingzhen Li<sup>*</sup>, Xiaze Yang, Chenyu Zhu, Kaiqi Liu, Xiaotong Zhao, Songlian Li, Toyota Li, Alan Zhao, Haobin Zhong, Yue Ma, Zhiyuan Ma<sup>✉</sup>

<sup>*</sup> Equal contribution. <sup>✉</sup> Corresponding author.

**Code: Coming soon.**

![A comparison of decoded-frame reward verification and SpecWM's latent verification, with WBench results](site/assets/motivation.webp)

## How SpecWM works

A streaming world model generates video in chunks as a user steers the camera. A fast draft model can propose each chunk, but a reward on decoded frames only tells the system whether to keep the proposal or regenerate it. What if verification could also correct the proposal?

SpecWM uses the target model’s prediction of the latent velocity field to produce a clean candidate. Its difference from the draft determines whether to accept, refine, or regenerate the chunk. For the shortest refinement, the candidate itself becomes the output. The models are frozen throughout.

On LingBot, a single late denoising step improves perceptual preference, while three steps help the camera follow the requested trajectory. SpecWM therefore starts refinement earlier when a control changes and shortens it as the motion continues.

## Results

| Evaluation | What changes? | Finding |
| --- | --- | --- |
| WBench Navigation | LingBot 1.3B draft and 14B target | **1.63×** generation-loop speedup over Target-only. NavScore reaches **85.63**, compared with 85.49 for Target-only and 75.99 for Draft-only. |
| LongSpecBench | Longer rollouts with repeated turns and revisits | Across 80 evaluation cases, SpecWM reaches **76.56** revisit consistency at **1.67×** speedup. Target-only scores 76.77. |
| Hy-Nomas-Bench | One 8B model with 4 draft steps and 8 target steps | Across 280 cases, ties are the most frequent judgment against Target-only in each of the four human-rated dimensions. SpecWM runs at **1.33×** the target’s generation speed. |

Speedups use each benchmark’s Target-only generation loop as the reference and exclude model loading and final video decoding.

## Citation

```bibtex
@misc{li2026specwm,
  title         = {{SpecWM}: Turning Verification into Refinement for Streaming World Models},
  author        = {Jiaming Li and Lingzhen Li and Xiaze Yang and Chenyu Zhu and Kaiqi Liu and Xiaotong Zhao and Songlian Li and Toyota Li and Alan Zhao and Haobin Zhong and Yue Ma and Zhiyuan Ma},
  year          = {2026},
  eprint        = {2611.26211},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url           = {https://arxiv.org/abs/2611.26211}
}
```

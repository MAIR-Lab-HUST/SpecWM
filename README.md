<h1 align="center">SpecWM: Turning Verification into Refinement for Streaming World Models</h1>

<p align="center">
  Jiaming Li<sup>1,2,*</sup>, Lingzhen Li<sup>1,*</sup>, Xiaze Yang<sup>1</sup>, Chenyu Zhu<sup>1</sup>, Kaiqi Liu<sup>3</sup>, Xiaotong Zhao<sup>2</sup>, Songlian Li<sup>2</sup>, Toyota Li<sup>2</sup>, Alan Zhao<sup>2</sup>, Haobin Zhong<sup>2</sup>, Yue Ma<sup>4</sup>, Zhiyuan Ma<sup>1,✉</sup>
</p>
<p align="center">
  <sup>1</sup> Huazhong University of Science and Technology · <sup>2</sup> Tencent · <sup>3</sup> Peking University · <sup>4</sup> The Hong Kong University of Science and Technology<br>
  <sup>*</sup> Equal contribution · <sup>✉</sup> Corresponding author
</p>
<p align="center">
  <a href="https://arxiv.org/abs/2611.26211"><b>Paper</b></a> · <a href="https://arxiv.org/pdf/2611.26211">PDF</a> · <a href="https://mair-lab-hust.github.io/SpecWM/"><b>Project page</b></a> · <b>Code: Coming soon.</b>
</p>

A streaming world model has to follow the next camera command before the user has moved on. A small model can draft the next video chunk quickly. If a verifier only scores decoded frames, however, a rejected chunk still costs a full run of the larger model. **SpecWM uses verification to produce a correction.** With both models frozen, it reaches target-level navigation control on WBench at **1.63×** the target’s generation speed.

![The target’s latent velocity prediction provides a score and a correction. The right panel compares speed, aesthetics, navigation and a horse-riding sequence.](site/assets/motivation.webp)

[Qualitative examples](#qualitative-examples) · [Method](#method) · [Results](#results) · [Citation](#citation)

## Qualitative examples

Read each row from left to right. The rows show Target-only, Draft-only, SDVG-style and SpecWM under the controls drawn beneath the frames.

### WBench Navigation · The camera turns around a stopped car

The prompt calls for a red sports car waiting at a traffic light. As the camera turns, the car should move **within the image** while staying in the same place **on the road**. Watch the car against the lane markings in the highlighted frames. Draft-only mixes the camera turn with vehicle motion, and the SDVG-style car starts to move. SpecWM shows successive views of the stopped car, as Target-only does.

![Four rows of a red car at a traffic light. Boxes mark unintended vehicle motion during camera turns.](readme-assets/wbench-parked-car.webp)

### LongSpecBench · Turning back across a rooftop terrace

The red cushions and glass railing give the viewer landmarks to recognize across turns. In the two marked intervals, Draft-only and SDVG-style turn too little and linger on the outward view. Follow the bottom row through the same intervals: SpecWM brings the terrace furniture back into view and the arrangement remains recognizable. This is what a revisit tests beyond the quality of any single frame.

![Repeated turns on a rooftop terrace. Marked intervals compare the camera response and the reappearance of the terrace furniture.](readme-assets/longspec-terrace.webp)

### Hy-Nomas-Bench · Keeping one telescope at the coastal lookout

Here all four methods use the same 8B weights. The four-step draft and eight-step target differ in denoising budget. The scene contains one telescope beside a low wall. In the marked SDVG-style frames, a second telescope appears beside the first. Draft-only loses the scene structure late in the sequence. In the SpecWM row the visible telescope stays a single object as the viewpoint changes.

![Coastal lookout with one telescope. The SDVG-style row shows duplication and the Draft-only row marks a late structural failure.](readme-assets/hy-nomas-telescope.webp)

## Method

![SpecWM pipeline showing the draft proposal, the fixed final-stage target probe and the three possible routes.](site/assets/pipeline.webp)

1. **Probe the draft in latent space.** On LingBot, align the draft trajectory to the target’s noise levels. Given the same committed history and camera controls, one final-stage evaluation of the target velocity field produces a clean latent candidate. Its normalized L₁ distance from the draft output measures their disagreement.
2. **Choose how much target computation to spend.** Two thresholds select **Accept** (keep the draft), **Refine** (correct the draft), or **Reject** (run the target’s full sampler). The shortest refinement directly uses the probe candidate, so it needs no additional target denoising.
3. **Choose where refinement starts.** With verification held fixed, one-step refinement favors perceptual preference. Starting earlier and taking three steps improves trajectory control. For chunks routed to Refine, LingBot uses three steps at a control change, two in the following chunk and one during continued motion. The original probe sets the route. Only the final corrected latent is committed to the history.

LingBot’s 1.3B draft can prepare the next chunk while the 14B target verifies the current one. If the current draft is replaced, its continuation is generated again from the corrected history. Hy-Nomas runs the two roles sequentially with shared weights and one cache. On its eight-step grid the corresponding correction intervals span six, four and two fine steps.

## Results

**WBench Navigation.** Across the full 158-case split, SpecWM and SDVG-style both accept 68% of chunks. SpecWM refines another 13%, bringing the share that needs full target generation from 32% to 19%, including target-only fallback. The difference shows up in both the generation time and the navigation score.

| Method | Generation speedup ↑ | HPSv3 ↑ | Imaging ↑ | NavScore ↑ |
| --- | ---: | ---: | ---: | ---: |
| Draft-only (1.3B) | 4.35× | 72.49 | 64.67 | 75.99 |
| Target-only (14B) | 1.00× | 74.57 | 66.82 | 85.49 |
| SDVG-style | 1.42× | 73.98 | 66.04 | 75.92 |
| **SpecWM** | **1.63×** | **77.66** | **67.19** | **85.63** |

**LongSpecBench.** We evaluate 80 long rollouts, each with 509 frames, 10–12 action turns and revisits. Revisit consistency rises from 66.40 for Draft-only to **76.56** for SpecWM, close to Target-only’s 76.77. SpecWM runs at **1.67×** speedup and leads the compared methods on both world-model quality (WMQ **72.41**) and the quality-efficiency score (QES **70.32**).

**Hy-Nomas-Bench.** Across 280 cases, evaluators compare prompt following, physical plausibility, camera control and spatial memory. SpecWM wins more comparisons than it loses against both Draft-only and SDVG-style in all four dimensions. Against the eight-step target, ties are the most frequent outcome in every dimension, while SpecWM achieves **1.33×** speedup.

Speedup is measured over the generation loop relative to each benchmark’s Target-only run. It includes verification, cache updates and any routing or rollback costs, and excludes model loading and final video decoding. LingBot uses four GPUs per model, with two groups for overlapped execution. Hy-Nomas uses the same eight-GPU allocation across methods.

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

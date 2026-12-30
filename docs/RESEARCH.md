# Research behind the plan

Gathered 30 December 2026.

## How far to trust this

Many websites blocked direct reading during the research, so the evidence comes in two strengths:

- **[R]** The source itself was read (mostly GitHub repos, package registries, model pages and official docs kept on GitHub).
- **[S]** Only a search engine's extract of the page was seen. Good enough to design from, but re-open the page before relying on an exact number.

Lines marked **Our call** are design judgement, not findings. The real test is watching a child play.

## 1. Existing apps

- Dino apps for ages 2–6 are mostly bundles of mini-games behind a paywall. Examples: [Yateland Dinosaur Games](https://play.google.com/store/apps/details?id=com.imayi.dinokids&hl=en_AU), [Dino Puzzle](https://apps.apple.com/us/app/dino-puzzle-games-for-kids/id1354426030), [LEGO DUPLO World](https://apps.apple.com/us/app/lego-duplo-world/id1458749093). [S]
- Closest feature match for pet care: [Dino Dig Crew](https://play.google.com/store/apps/details?id=com.jellysnow.dinodig&hl=en_US), where you feed, bathe and dress a dino. [S]
- Closest match for the zoo: Dinorama, which [starts with one dinosaur](https://thegamerwithkids.com/2013/03/27/dinorama-v1-0-for-ipad-review-a-dinosaur-theme-park-children-can-build-and-manage/) and a park entry fee. Common Sense Media warns that [younger kids may struggle to manage it all](https://www.commonsensemedia.org/app-reviews/dinorama). The coverage dates from about 2013. [S]
- No preschool app was found that combines a zoo economy with pet care.

**What parents complain about [S]:** locked content that makes children beg ([example](https://apps.apple.com/us/app/dinosaur-island-games-for-kids/id1324885477?see-all=reviews&platform=iphone)), being told to hurry ([Eggspress](https://www.commonsensemedia.org/app-reviews/dinosaur-train-eggspress)), crying dinos and sirens ([Dino Hospital](https://www.commonsensemedia.org/app-reviews/dino-hospital-hd)), frightening roars ([Dinosaur Zoo](https://www.commonsensemedia.org/app-reviews/dinosaur-zoo)) and unclear instructions ([Bluey: Let's Play](https://www.goodplayguide.com/reviews/bluey-lets-play/)).

**What works [S]:** feeding as the lesson itself, with counting, shapes and colours ([Sago Mini Pet Cafe](https://sagomini.com/article/pet-cafe-letter-to-parents/)); no rules, points or written instructions, with expressions guiding play ([Toca Pet Doctor](https://www.commonsensemedia.org/app-reviews/toca-pet-doctor)); simple coins from chores ([Dr. Panda Home](https://apps.apple.com/us/app/-/id741224942)).

## 2. Hunger, waiting and money

- Pets that decay or die are known to upset children. Early virtual pets [could die within half a day](https://en.wikipedia.org/wiki/Tamagotchi_effect), and their graves were [judged excessive](https://www.domusweb.it/en/news/2026/01/22/tamagotchi-story-design-90s.html). [S]
- "Come back later" timers are a recognised dark pattern, [playing by appointment](https://dl.acm.org/doi/fullHtml/10.1145/3701571.3701604). [S]
- In a study of 160 children aged 3–5, [almost all had at least one manipulative design](https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/) in their most-used apps, including characters who pressure the child. [S]
- Most preschoolers [don't yet understand what money is worth](https://illinoisearlylearning.org/tipsheets/coins/). Sorting and handling coins comes first. [S]
- Preschoolers often [misread progress bars and other abstract symbols](https://faculty.washington.edu/alexisr/HiddenSymbols.pdf). [S]
- Expected rewards [reduced later free-choice drawing](https://files.eric.ed.gov/fulltext/ED084210.pdf); surprise rewards didn't. [S]

**Our call:** hunger and friendship can fall, but only during active play and with a floor. The wait is 150 seconds, about one mini-game, shown as a leaf filling up. Prices are countable coins. At most 3 dinos have needs at once.

## 3. Touch, guides and mistakes

- Targets of at least [2 cm × 2 cm](https://www.nngroup.com/articles/children-ux-physical-development/) for young children. [S]
- Children aged 3–6 [completed 82% of tap and drag tasks](https://mintviz.usv.ro/publications/ijhcs2015.pdf), improving with age. [S]
- Dragging is disputed. [One framework](https://init.cise.ufl.edu/wp-content/uploads/sites/378/2019/04/TIDRC-Framework-soni-et-al-IDC19-final.pdf) says avoid it under 4. Hence the tap-tap alternative everywhere. [S]
- **Guides need a voice and a demonstration.** In a study of 34 children aged 2–5, [on-screen changes alone didn't work at any age](http://faculty.washington.edu/alexisr/TouchscreenPrompts.pdf). Between 3 and 3½, children quickly became able to follow spoken prompts and demonstrations. [S]
- Sesame Workshop suggests prompting after [6–8 idle seconds in games](https://joanganzcooneycenter.org/wp-content/uploads/2020/02/SesameWorkshop-2012.pdf) and three levels of help for wrong answers. It dates from 2012, but nothing newer with numbers was found. [S]

**Our call:** idle help at 7, 14 and 21 seconds; the exact hand gesture is shown at 14.

## 4. Letters and learning

- Children hear whole words first, then syllables, then single sounds ([ASHA](https://pubs.asha.org/doi/10.1044/0161-1461(2005/031))). In one cited study, 46% of 4-year-olds could split syllables and [none could split single sounds](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.02072/xml). [S]
- Children are about [11 times likelier to know their own first initial](https://www.researchgate.net/publication/223693238_An_investigation_of_four_hypotheses_concerning_the_order_by_which_4-year-old_children_learn_the_alphabet_letters) than letters outside their name. [S]
- Teaching letter names and sounds together [did better than sounds alone](https://www.shanahanonliteracy.com/blog/letter-names-or-sounds-first-you-might-be-surprised-by-the-answer) in one preschool study. [S]
- Say letter sounds [without an added "uh"](https://www.readingrockets.org/reading-101/reading-101-learning-modules/course-modules/phonological-and-phonemic-awareness/practice). [S]
- Useful learning apps are active, engaging, meaningful and social, [built around a learning goal](https://www.psychologicalscience.org/publications/educational-apps.html). Unrelated games and hotspots [added no significant benefit](https://www.pure.ed.ac.uk/ws/files/242177902/TakacsEtal2015RERBenefitsAndPitfalls.pdf) in digital storybooks. [S]

| Skill | Evidence [S] | Starts at → grows to (our call) |
|---|---|---|
| Counting | Understanding "three" comes at [around 3 years 5 months](https://www.harvardlds.org/wp-content/uploads/2018/05/Sarnecka-2008-How-counting-represents-number-What-children-must-learn-and-when-they-learn-it.pdf) on average | 1–3 → 5 |
| Memory pairs | [3–4 pairs](https://peabody.kids/kids-guides/memory-match-game-for-kids) for ages 3–4 | 2 → 6 pairs |
| Jigsaw | Guides disagree: [4–12 pieces](https://zazookids.com/learn/puzzle-pieces-by-age/) at age 3 | 4 → 12 pieces |
| Patterns | At 4, [77% can copy one, about half can extend it](https://research-repository.griffith.edu.au/server/api/core/bitstreams/1cf75cd4-cd8a-4647-83cc-2cd6c9412c76/content) | Copying only |

## 5. Healthy use and safety

- Current AAP policy (2026) frames limits by family and quality, and mentions [under an hour a day](https://publications.aap.org/pediatrics/article/157/2/e2025075320/206129/Digital-Ecosystems-Children-and-Adolescents-Policy) for toddlers and preschoolers. WHO (2019) says [no more than 1 hour](https://iris.who.int/server/api/core/bitstreams/bfce7d1e-43d8-4e28-ba1b-8f6cf9da2661/content) at ages 3–4. [S]
- Two-minute warnings [made stopping harder](https://faculty.washington.edu/alexisr/ScreenTimeTantrums.pdf). Natural stopping points, and the device ending play rather than the parent, went better. Hence "Dino bedtime". [S]
- No more than [three flashes a second](https://w3c.github.io/wcag21/understanding/three-flashes-or-below-threshold.html). We allow none. [S]

## 6. Technology

- Phaser 4 is stable: [4.3.0 came out on 10 December 2026](https://github.com/phaserjs/phaser/releases). It is very new, so 4.2.1 is the fallback. [R]
- Chrome on Android supports full-screen and landscape web apps ([MDN data](https://github.com/mdn/browser-compat-data/blob/main/manifests/webapp/orientation.json)) [R]. Some 2026 reports describe [Play Protect blocking installs](https://issues.chromium.org/issues/569517876), so an APK is the backup [S].
- GitHub Pages sites are [public even when the repo is private](https://github.com/github/docs/blob/main/data/reusables/pages/private_pages_are_public_warning.md). [R]
- Playwright can [control time](https://github.com/microsoft/playwright/blob/main/docs/src/clock.md) for timer tests, and [test offline use in Chromium](https://github.com/microsoft/playwright/blob/main/docs/src/service-workers-js-python.md). [R]
- Not chosen: Godot (its docs report [issues in Safari](https://github.com/godotengine/godot-docs/blob/master/tutorials/export/exporting_for_web.rst), and it is harder to test here), DragonBones ([no npm release since 2022](https://www.npmjs.com/package/dragonbones.js)), Spine ([paid licence](https://github.com/EsotericSoftware/spine-runtimes/blob/4.3/LICENSE)). [R]

## 7. Making the art for free

**Where to run it**

| Option | Findings | Verdict |
|---|---|---|
| Kaggle | About [30 free GPU hours a week](https://fastero.com/blog/kaggle-gpu), two 16 GB cards, runs up to 12 hours, phone verification needed [S]. Runs can be [started and collected by command line](https://github.com/Kaggle/kaggle-cli/blob/main/docs/kernels.md) [R] | First choice |
| Colab | Now has an [official command line](https://github.com/googlecolab/google-colab-cli) [R]. Google publishes no free allowance, and [heavy users get cut off](https://freakyjolly.com/google-colab-free-gpu-limits/) [S] | Backup |
| Build container, no GPU | One published CPU run took [about 376 seconds per picture](https://github.com/lemonade-sdk/lemonade/pull/4232) [S] | Last resort |

- A style add-on for FLUX.2-klein was trained on a free Kaggle card in [about 4.5 hours](https://github.com/GMCobraz/flux2-klein-watercolor-lora). The same project found free Colab ran out of memory. [S]
- Kaggle's terms are reported to limit free use to [personal, non-commercial work](https://www.maborak.com/blog/kaggle-free-gpu-ai-server). Read the terms themselves before relying on this. [S]

**Model licences, checked on Hugging Face [R]**

| Use | Model | Licence |
|---|---|---|
| Pictures and style training | [FLUX.2-klein-4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) and [its base version](https://huggingface.co/black-forest-labs/FLUX.2-klein-base-4B) | Apache 2.0 |
| Poses, hidden joints | [Qwen-Image-Edit-2511](https://huggingface.co/Qwen/Qwen-Image-Edit-2511) | Apache 2.0 |
| Splitting into layers | [Qwen-Image-Layered](https://huggingface.co/Qwen/Qwen-Image-Layered) / [Ming-Image Design-Layer](https://huggingface.co/inclusionAI/Ming-Image-0.2-Design-Layer) | Apache 2.0 / MIT |
| Cut-outs | [BiRefNet](https://huggingface.co/ZhengPeng7/BiRefNet) / [SAM 2.1](https://huggingface.co/facebook/sam2.1-hiera-small) | MIT / Apache 2.0 |
| **Avoid** | FLUX.2-klein-9B, FLUX.3-klein, Qwen-Image-2.1 | Non-commercial or non-standard |

- Google's image models were ruled out. Their terms are quoted as [barring use in services directed at under-18s](https://discuss.ai.google.dev/t/age-requirements/198691), and no official answer was found on pre-made pictures. [S]

**Rigging repos**

- [Rev2D](https://github.com/RevStudio/Rev2D) (MIT): a rig is one JSON file, and an agent can render, measure and fix it without a screen. Its examples include non-human shapes. There is no web player or npm release yet. [R]
- [See-through](https://github.com/shitagaki-lab/see-through) and tools built on it are [trained on anime characters](https://github.com/MangoLion/stretchystudio) and may not split other styles correctly. [R]
- [Iki](https://github.com/zeikar/iki) (MIT) is aimed at talking front-facing characters. [R]

**Game repos:** [kids-learning-games](https://github.com/tamakiramimy/kids-learning-games) is the nearest found, but it is mostly in Chinese and no licence file was found, so its code can't be reused. [Phaser's examples](https://github.com/phaserjs/examples) are MIT for code, but their pictures and sounds are not free to reuse. [R]

## 8. Voice and fonts

- [Kokoro, timestamped build](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped) (Apache 2.0) runs without a GPU and is meant to supply word timings. [R for licence; quality untested]
- Computer voices are a known weak spot for single letter sounds. [Feed the Monster](https://github.com/curiouslearning/FeedTheMonsterJS) has English recordings under CC BY, which requires credit. [R]
- [Andika](https://www.npmjs.com/package/@fontsource/andika) has the one-storey a and g that children learn to write. [Fredoka](https://www.npmjs.com/package/@fontsource/fredoka) suits titles, but its capital I and small l look alike. Both are under the Open Font License. [R]

## Still unknown

- How good the free models look in the target style. Step 2 answers this.
- Kaggle's exact limits on a new account, and real time per picture.
- Whether the web app installs cleanly on the actual tablet. Step 1 answers this.
- Ideal idle and waiting times for this player. Step 7's playtest starts to answer this.

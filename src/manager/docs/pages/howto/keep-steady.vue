<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import Banner from "@/kit/Banner.vue";
import DocKeyList from "../../../components/docs/DocKeyList.vue";
import DocRef from "../../../components/docs/DocRef.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";

const ways = [
  { term: "Keep one pick for good: the row lock", desc: "Click the lock on a row once to lock its seed: it keeps rolling the same way on every Generate. On a wildcard, click again to lock the value: it always takes the option it picked last run, whatever the seed or the rules above it do. On a combine or derivation whose text has an @reference, the second click locks what those references picked last run (and its {a|b} rolls), while its $variables still read live and a derivation still picks its branch by its conditions. A third click unlocks. The value step needs one run first; until then the second click unlocks." },
  { term: "Keep one pick for a batch: Hold across run", desc: "Right-click a row, or switch it on in the row's editor. Every loop frame of one Generate shares the pick; the next Generate picks again. Good for one character through a story." },
  { term: "Always the same option: untick the others", desc: "In the row's editor, untick every option but one. Or use a Fixed Values module if it never changes at all." },
  { term: "Keep every pick: fix the Context seed", desc: "Set the WP Context's seed to fixed (control after generate). The same seed and the same modules give the same prompt every time." },
  { term: "Keep the image too: fix the sampler seed", desc: "The prompt and the sampler have separate seeds. For the same image, fix both. With a loop, lock the seeds in WP Seed List." },
  { term: "Keep one frame: lock it on that frame", desc: "With a loop, pick the frame's chip and lock the row there. Only that frame keeps its pick." },
];
</script>

<template>
  <DocPage
    group="How to"
    title="Keep something the same"
    icon="pi pi-lock"
    tone="neutral"
    blurb="Keep a style, a character or a whole prompt while the rest keeps changing."
  >
    <DocSection title="Choose how long it should stay">
      <DocKeyList :items="ways" />
      <Banner tone="info" note>
        Found a prompt you like? In WP Debug, note the Context's seed and put it back in the seed
        box later, or lock the rows that matter. The Test Runner's <b>Copy seed</b> does the same
        for a seed you found there.
      </Banner>
    </DocSection>

    <DocSection title="Good to know">
      <ul>
        <li>A seed lock keeps the module's dice the same. If you edit its options, or a constraint
          above it changes the odds, the result can still change. A value lock keeps the option
          itself, and constraints whose source sits above it keep that source fitting the locked
          value (see <DocRef id="constraints" />). Hold across run keeps the finished text for one
          Generate.</li>
        <li>A value-locked row shows its option in a small badge next to its name. Its editor shows
          a <b>Locked value</b> switch to turn it off. A value-locked combine or derivation shows
          how many picks it holds (<b>2 picks held</b>); click its lock to unlock it.</li>
        <li>Hide from prompt, Hold across run, No repeats and Roll in order apply to every frame, so they're greyed
          out while you edit a single frame.</li>
        <li>The full story of seeds is on <DocRef id="seeds-and-loops" />.</li>
      </ul>
    </DocSection>

    <DocSection title="Related">
      <CrossLinks
        :links="[
          { id: 'seeds-and-loops', label: 'Seeds &amp; loops', icon: 'pi pi-share-alt', tone: 'neutral' },
          { id: 'wp-seed-list', label: 'WP Seed List', icon: 'pi pi-clone', tone: 'node' },
          { id: 'iteration-overrides', label: 'Per-iteration overrides', icon: 'pi pi-images', tone: 'neutral' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

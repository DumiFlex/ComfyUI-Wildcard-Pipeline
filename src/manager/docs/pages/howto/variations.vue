<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import Banner from "@/kit/Banner.vue";
import DocImage from "../../../components/docs/DocImage.vue";
import DocRef from "../../../components/docs/DocRef.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
import VarToken from "../../../components/docs/VarToken.vue";
</script>

<template>
  <DocPage
    group="How to"
    title="Make variations in one click"
    icon="pi pi-images"
    tone="neutral"
    blurb="Get several different prompts and images from one Generate, or every combination of a few options."
  >
    <DocSection title="Several random variations">
      <ol>
        <li>Add a <b>WP Context Loop</b> and wire its <code>context</code> output into your first
          WP Context's <code>upstream</code> input.</li>
        <li>Set <b>count</b> to how many variations you want, say 4.</li>
        <li>Add a <b>WP Seed List</b>: wire the loop's <code>loop_config</code> into it and its
          <code>seed</code> output into your sampler's seed.</li>
        <li>Press Generate once. You get four prompts and four images.</li>
      </ol>
      <DocImage
        src="images/docs/wp-context-loop-graph.png"
        ratio="16 / 7"
        caption="WP Context Loop (count 4) → WP Context → WP Prompt Assembler using $iteration of $iteration_total → one prompt per frame."
      />
      <Banner tone="warn" note>
        Skip the Seed List and the sampler uses the same seed for every frame, so two frames with
        the same prompt give the same image.
      </Banner>
    </DocSection>

    <DocSection title="Every combination of a few options">
      <p>
        To compare options side by side, open <b>Sweep combinations</b> on the loop, switch it on
        and add the wildcards to sweep. Three hair colours against two moods make six frames, one
        per pair. Keep the sampler on one fixed seed so only the prompt changes. More on
        <DocRef id="wp-context-loop" />.
      </p>
    </DocSection>

    <DocSection title="The next option on every Generate">
      <p>
        To work through a list from the first option to the last, right-click the wildcard's row →
        <b>Roll in order</b>, and set the WP Context's <b>control after generate</b> to
        <b>increment</b>. Every press of Generate then takes the next option, and after the last one
        it starts over. Set ComfyUI's batch count to the number of options to get them all in one
        go. See <DocRef id="seeds-and-loops" />.
      </p>
    </DocSection>

    <DocSection title="A different pick in every image">
      <p>
        Frames roll on their own, so two of them can land on the same option. Switch on
        <b>No repeats</b> on a wildcard and no frame takes an option another frame took, until all
        of them have been used. Right-click the row → <b>No repeats across frames</b>, or use the
        switch in its editor. The row then shows a <b>no repeats</b> badge. See
        <DocRef id="seeds-and-loops" />.
      </p>
    </DocSection>

    <DocSection title="Keep one thing the same across the batch">
      <p>
        Switch on <b>Hold across run</b> on a row, such as the character, and every frame keeps
        that pick while the rest changes. The next Generate picks a new one. See
        <DocRef id="howto-keep-steady" />.
      </p>
    </DocSection>

    <DocSection title="Number the frames">
      <p>
        <VarToken>$iteration</VarToken> is the frame number and
        <VarToken>$iteration_total</VarToken> the count. They're hidden from the prompt until you
        click their globe and Σ buttons on the loop. A derivation can also test
        <VarToken>$iteration</VarToken> to tell a story over the frames.
      </p>
    </DocSection>

    <DocSection title="Tell the files apart">
      <p>
        <DocRef id="wp-file-name" /> names each frame's file after its picks:
        <code>$outfit/%frame%_$light</code> puts every outfit in its own folder. Wire its
        <code>name</code> into Save Image's <code>filename_prefix</code>.
      </p>
    </DocSection>

    <DocSection title="Related">
      <CrossLinks
        :links="[
          { id: 'wp-context-loop', label: 'WP Context Loop', icon: 'pi pi-replay', tone: 'node' },
          { id: 'wp-seed-list', label: 'WP Seed List', icon: 'pi pi-clone', tone: 'node' },
          { id: 'iteration-overrides', label: 'Per-iteration overrides', icon: 'pi pi-images', tone: 'neutral' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

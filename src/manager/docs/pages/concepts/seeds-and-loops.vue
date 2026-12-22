<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import DocImage from "../../../components/docs/DocImage.vue";
import Banner from "@/kit/Banner.vue";
import DocFlow from "../../../components/docs/DocFlow.vue";
import DocKeyList from "../../../components/docs/DocKeyList.vue";
import DocDetails from "../../../components/docs/DocDetails.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
import VarToken from "../../../components/docs/VarToken.vue";

const keepSteady = [
  { term: "Nothing (default)", desc: "The module rolls again on every Generate and on every loop frame." },
  { term: "Hold across run", desc: "The module rolls once per Generate and keeps that result on every loop frame. The next Generate rolls again. Good for keeping one character or outfit through a batch." },
  { term: "No repeats", desc: "Wildcards only, and the other way round: no frame of a loop run takes an option another frame already took, until all of them have been used. Good for eight images with eight different hats." },
  { term: "Roll in order", desc: "Wildcards only: take the options one after another instead of rolling, one per Generate or one per frame. Good for working through a list from the first line to the last." },
  { term: "Lock pick / Lock seed", desc: "The module keeps the same result on every frame and every Generate until you unlock it. Good for an art style you've settled on. Wildcards call it Lock pick, other modules Lock seed." },
];

const strategies = [
  { term: "hash (default)", desc: "Each frame gets a seed worked out from the base seed. The seeds look random." },
  { term: "sequential", desc: "Seeds count up: base, base+1, base+2 … Easy to read out and type back in." },
  { term: "stride", desc: "Seeds take large even jumps from the base." },
];
</script>

<template>
  <DocPage
    group="How it connects"
    title="Seeds &amp; loops"
    icon="pi pi-share-alt"
    tone="neutral"
    blurb="How the seed decides every pick, how to keep something steady, and how to make many variations in one click."
  >
    <DocSection title="The seed decides the picks">
      <p>
        Every <b>WP Context</b> has a <code>seed</code>. The seed decides what each wildcard picks.
        Same seed, same picks; a new seed, new picks. With <b>control after generate</b> on
        <i>randomize</i> (ComfyUI's default), every Generate gives you a fresh set.
      </p>
      <p>
        Each module rolls on its own, so moving modules around, adding an option to one wildcard or
        adding a new module never changes what the others picked. To get back a prompt you liked,
        set the seed back to the number it used (WP Debug shows it).
      </p>
    </DocSection>

    <DocSection title="Keep something steady, or never repeat it">
      <p>
        Open a module's editor (or right-click its row) and use the <b>Runtime</b> buttons:
      </p>
      <DocKeyList :items="keepSteady" />
      <Banner tone="info" note>
        Lock the style and leave the subject free to see how one style looks across many subjects.
      </Banner>
      <DocDetails title="How Hold across run works">
        <p>
          Hold keeps the finished text, not just the seed. A wildcard holds its option even when a
          constraint changes the odds later in the batch, and a reference inside it is held too: an
          outfit of <VarToken>@{color} jeans</VarToken> that lands on "green jeans" stays "green
          jeans" for the whole run. It is worked out with the first frame's inputs, so a constraint
          that follows <VarToken>$iteration</VarToken> doesn't move it on later frames.
        </p>
        <p>
          A held <b>derivation</b> still picks its rule from the current inputs on every frame. What
          it holds is the random part of each rule, so a rule that fires again gives the same text it
          gave on the first frame.
        </p>
      </DocDetails>
    </DocSection>

    <DocSection title="No repeats across frames">
      <p>
        On its own, every frame rolls without knowing what the others got. With 10 options of equal
        weight, 8 frames almost always hold a repeat. Switch on <b>No repeats</b> in a wildcard's
        editor (or right-click its row → <b>No repeats across frames</b>) and each frame leaves out
        what the frames before it took.
      </p>
      <DocImage
        src="images/docs/no-repeats.png"
        alt="WP Context with a no repeats badge on the Place row, beside the six prompts of one loop run, each in a different place"
        caption="Six frames, six places. Time of day rolls as usual, so it may repeat."
      />
      <ul>
        <li>More frames than options? Every option comes up once, then a new round starts. The same
          option never comes up twice in a row, unless only one is allowed.</li>
        <li>Weights, filters and constraints still count: a frame picks among the unused options
          they allow. When they leave only used ones, it takes the least used.</li>
        <li>The empty (null) option isn't a repeat. It keeps its own chance on every frame.</li>
        <li>The same seed gives the same set. A frame that wouldn't have repeated keeps the pick it
          had with the switch off.</li>
        <li>A pick you lock to its value on one frame is left out of the other frames, before and
          after it. A row with a seed lock on Base keeps its one pick.</li>
        <li>A wildcard that picks several (<b>Pick</b> 2–3) spreads them over the frames the same
          way. References inside an option (<VarToken>@{…}</VarToken>) roll freely: No repeats
          looks at the row's own options.</li>
      </ul>
      <Banner tone="info" note>
        No repeats works inside one loop run. A second Generate, or a single image, starts fresh.
      </Banner>
    </DocSection>

    <DocSection title="One option after another">
      <p>
        Sometimes you want the whole list, not a roll: every outfit once, first to last. Switch on
        <b>In order</b> in a wildcard's editor (or right-click its row → <b>Roll in order</b>) and
        set the seed's <b>control after generate</b> to <b>increment</b>. Each Generate then takes
        the next option.
      </p>
      <DocImage
        src="images/docs/roll-in-order.png"
        alt="WP Context with an in order badge on the Place row and its seed on increment, beside the prompts of three runs, each with the next place from the list"
        caption="Three presses of Generate, three places in list order. Time of day still rolls."
      />
      <ul>
        <li>The seed is the place in the list. Seed 0 is the first option, seed 1 the second, and
          after the last option it starts over. Type a seed to jump to a place. WP Debug says which
          one you got, such as <b>in order: 3 of 12</b>.</li>
        <li>With the seed on <b>randomize</b> you would land anywhere, so the row warns you, and
          right-click → <b>Set the seed to increment</b> fixes it.</li>
        <li>Inside a WP Context Loop every frame takes the next option, and the next Generate carries
          on after the last frame. With <b>Hold across run</b> on as well, all frames share one
          option and the next Generate takes the next one.</li>
        <li>Only the options this use allows count: filters, constraints and weight 0 leave options
          out. Other weights have no effect. The empty (null) option is one place in the list.</li>
        <li>If a constraint allows different options from run to run, the list it counts through
          changes too, so an option can come up twice or be skipped.</li>
        <li>Two rows in order move together: first with first, second with second. For every
          combination use <b>Sweep combinations</b> on the <DocRef id="wp-context-loop" />.</li>
        <li>A wildcard that picks several takes the next few each time.</li>
      </ul>
    </DocSection>

    <DocSection title="Many variations in one click">
      <p>
        Put a <b>WP Context Loop</b> in front of your first WP Context and set its <b>count</b>.
        One Generate then runs the workflow that many times, each frame with its own picks.
      </p>
      <DocFlow figure="seeds-and-loops-flow"
        :stages="[
          { icon: 'pi pi-replay', name: 'WP Context Loop', sub: 'count N', tone: 'node' },
          { icon: 'pi pi-sitemap', name: 'WP Context', sub: 'new picks each frame', tone: 'node' },
          { icon: 'pi pi-align-left', name: 'Prompt Assembler', sub: 'N prompts', tone: 'node' },
        ]"
        :arrows="['frame 1…N', '$vars']"
        caption="The loop runs the chain N times and you get one prompt per frame."
      />
      <p style="margin-top: 14px;">
        Inside a loop you can use <VarToken>$iteration</VarToken> (the frame number, from 1) and
        <VarToken>$iteration_total</VarToken> (the count). Both are hidden from the prompt at first. To print
        them, switch off the globe button (for <VarToken>$iteration</VarToken>) and the Σ button
        (for <VarToken>$iteration_total</VarToken>) next to <b>Iteration var</b> on the loop.
      </p>
    </DocSection>

    <DocSection title="Give each image its own sampler seed">
      <p>
        A plain KSampler uses one seed for every frame. If two frames roll the same prompt, you get
        the same image twice. Add a <b>WP Seed List</b> and wire the loop's
        <code>loop_config</code> into it: it gives the sampler one seed per frame and matches the
        loop's count by itself.
      </p>
      <DocFlow figure="seeds-and-loops-flow-2"
        :stages="[
          { icon: 'pi pi-replay', name: 'WP Context Loop', sub: 'N prompts', tone: 'node' },
          { icon: 'pi pi-clone', name: 'WP Seed List', sub: 'N seeds', tone: 'node' },
          { icon: 'pi pi-image', name: 'KSampler', sub: 'N different images', tone: 'neutral' },
        ]"
        :arrows="['loop_config', 'paired in order']"
        caption="Prompt 1 goes with seed 1, prompt 2 with seed 2, and so on."
      />
      <p style="margin-top: 14px;">
        Simpler options: put <VarToken>$iteration</VarToken> in the prompt so no two prompts match,
        or send <VarToken>$iteration</VarToken> through <b>WP Var → Int</b> into the sampler's seed.
      </p>
    </DocSection>

    <DocSection title="Make a batch you can repeat">
      <p>
        Turn on <b>Override Context seed</b> on the loop. The loop then works out every frame's
        seed from its own seed, so the same loop seed always gives the same batch. The
        <b>strategy</b> buttons choose how those seeds are spread. It only changes which numbers are
        used; every strategy gives each frame its own picks.
      </p>
      <DocKeyList :items="strategies" />
      <p style="margin-top: 14px;">
        With it off (the default), each WP Context uses its own seed and the loop changes it a
        little per frame.
      </p>
    </DocSection>

    <DocSection title="Pick the seed per node">
      <p>
        <b>WP Seeds</b> holds named seeds, each with its own value for every frame. Put it after the
        loop and every WP Context gets a <b>Seed from</b> chip: Auto, Loop, Own seed or one of the
        WP Seeds rows. Nothing takes over on its own, so a wired seed or the loop's override is only
        used where the chip says so.
      </p>
    </DocSection>

    <DocSection title="Keep the frames you liked">
      <p>
        <b>Per-iteration seeds</b> (on the loop and on WP Seed List) lists the seed each frame will
        use. Lock a frame's seed to keep it while the rest keep changing. <b>Lock all</b>,
        <b>Copy</b> and <b>Paste</b> (as <code>#N: seed</code> lines) work on the whole list.
      </p>
      <Banner tone="info" note>
        After a run you liked, use <b>Prev</b>. The list shows the seeds for the next run, and with
        randomize on those have already moved. Prev locks the seed the frame used last time. On the
        loop it needs Override Context seed on.
      </Banner>
    </DocSection>

    <DocSection title="Good to know">
      <ul>
        <li><b>Count 1</b> or the loop's <b>Bypass loop</b> switch runs a single frame without
          unwiring anything.</li>
        <li>To drive the seed from another node, right-click the node and convert <code>seed</code>
          to an input.</li>
        <li>To compare chosen options instead of random ones, use the loop's
          <b>Sweep combinations</b> (see WP Context Loop).</li>
        <li>To change one frame on its own, see Per-iteration overrides.</li>
      </ul>
    </DocSection>

    <DocSection title="Works with">
      <CrossLinks
        :links="[
          { id: 'wp-context-loop', label: 'WP Context Loop', icon: 'pi pi-replay', tone: 'node' },
          { id: 'wp-seed-list', label: 'WP Seed List', icon: 'pi pi-clone', tone: 'node' },
          { id: 'wp-seeds', label: 'WP Seeds', icon: 'pi pi-table', tone: 'node' },
          { id: 'wp-context', label: 'WP Context', icon: 'pi pi-sitemap', tone: 'node' },
          { id: 'iteration-overrides', label: 'Per-iteration overrides', icon: 'pi pi-images', tone: 'neutral' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

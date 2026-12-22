<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import DocImage from "../../../components/docs/DocImage.vue";
import DocKeyList from "../../../components/docs/DocKeyList.vue";
import DocRef from "../../../components/docs/DocRef.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
import VarToken from "../../../components/docs/VarToken.vue";
import Banner from "@/kit/Banner.vue";
import CodeBlock from "@/kit/CodeBlock.vue";

const flux = `{
  "scene": "$place",
  "subjects": [
    { "description": "$subject", "action": "$pose" },
    { "description": "$companion" }
  ],
  "style": "$style",
  "lighting": "$light",
  "mood": "$mood"
}`;

const rules = [
  { term: "Values are escaped", desc: "A quote or a line break in a rolled value can't break the JSON: a sign reading \"OPEN\" goes in with its quotes escaped." },
  { term: "Empty values are left out", desc: "When every variable in a value came out empty, the value goes together with its name. When every variable in a list item did, the whole item goes, so a second subject that rolled nothing leaves no trace. What you typed yourself stays, an empty \"\" too." },
  { term: "Without quotes: numbers and lists", desc: "\"seed\": $n puts a number in as a number, and true, false, a list or a JSON object as they are. Any other text gets its quotes. A wildcard that picks several becomes a list: \"color_palette\": $colors gives [\"deep navy\", \"coral\"]." },
  { term: "Commas are tidied inside each value", desc: "The comma an empty variable leaves is removed, as in a text prompt, but never across two values." },
  { term: "Small slips are fine", desc: "A comma after the last item and a line break inside quotes are accepted. For anything else the preview names the line, and the run stops with the same message instead of sending a broken prompt to the model." },
];

const layouts = [
  { term: "Ideogram 4 · photo", desc: "A description, a style with camera and light, then the background and the elements in it. Ideogram was trained on these names in this order, so keep the order." },
  { term: "Ideogram 4 · poster with text", desc: "An art style instead of a camera, and an element of type text whose text is lettered in the image exactly as written." },
  { term: "FLUX.2", desc: "Scene, subjects, style, lighting, mood and camera. FLUX.2 takes any names you like, so add or remove lines freely." },
];
</script>

<template>
  <DocPage
    group="How to"
    title="Write a JSON prompt"
    icon="pi pi-code"
    tone="neutral"
    blurb="Fill a JSON prompt for Ideogram 4 or FLUX.2 from your wildcards, valid whatever they roll."
  >
    <DocSection title="Switch the Assembler to JSON">
      <ol>
        <li>On a <b>WP Prompt Assembler</b>, click <b>JSON</b> next to <b>preview</b>.</li>
        <li>Click the page button beside it and pick a layout. The prompt you already wrote goes into
          its main description; or type your own JSON.</li>
        <li>Put your <VarToken>$variables</VarToken> inside the quotes. The chips and the
          <code>$</code> list work as always.</li>
        <li>Wire <code>prompt</code> into the model's text encoder or prompt box.</li>
      </ol>
      <DocImage
        src="images/docs/json-prompt.png"
        ratio="1720 / 860"
        caption="A FLUX.2 layout filled from a Context. The preview lays the JSON out; the node prints it on one line. $companion rolled nothing, so its subject is left out, and the quotes in the sign are escaped."
      />
      <CodeBlock :code="flux" title="Template" syntax="prompt" size="sm" />
    </DocSection>

    <DocSection title="What it does with your variables">
      <DocKeyList :items="rules" />
    </DocSection>

    <DocSection title="The layouts">
      <DocKeyList :items="layouts" />
      <Banner tone="info" note>
        A name nothing sets is left out like an empty one, so a layout works before you replace every
        <VarToken>$variable</VarToken> in it. It still counts as missing in the header.
      </Banner>
      <p>
        For exact placement, Ideogram's elements also take a <code>bbox</code>: four numbers from 0 to
        1000 in the order top, left, bottom, right, such as
        <code>"bbox": [100, 50, 600, 450]</code>. Its colors are written
        <code>#RRGGBB</code> in capitals.
      </p>
    </DocSection>

    <DocSection title="Good to know">
      <ul>
        <li>The <code>negative</code> output stays plain text, collected from the variables the JSON
          printed. FLUX.2 has no negative prompt: write what you want to see instead.</li>
        <li>With a loop, a frame's own prompt is JSON too: the switch counts for every frame.</li>
        <li>A template saved to the library is only its text. Loading one that is JSON turns the
          switch on, and loading a text one turns it off.</li>
        <li>A template wired into the input works the same way: it has to be JSON.</li>
        <li><b>WP Prompt Cleaner</b> recognizes a JSON prompt and cleans each value on its own (see
          <DocRef id="wp-prompt-cleaner" />).</li>
      </ul>
    </DocSection>

    <DocSection title="Read next">
      <CrossLinks
        :links="[
          { id: 'wp-prompt-assembler', label: 'WP Prompt Assembler', icon: 'pi pi-align-left', tone: 'node' },
          { id: 'wp-prompt-cleaner', label: 'WP Prompt Cleaner', icon: 'pi pi-ban', tone: 'node' },
          { id: 'templates', label: 'Templates', icon: 'pi pi-file', tone: 'neutral' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

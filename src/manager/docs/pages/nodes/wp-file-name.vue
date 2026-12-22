<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import DocAnnotated from "../../../components/docs/DocAnnotated.vue";
import DocUseWhen from "../../../components/docs/DocUseWhen.vue";
import DocFields from "../../../components/docs/DocFields.vue";
import DocKeyList from "../../../components/docs/DocKeyList.vue";
import DocRef from "../../../components/docs/DocRef.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
import Banner from "@/kit/Banner.vue";

const words = [
  { term: "%date%", desc: "Today, as 2026-12-22. For another order write it out: %date:dd.MM.yyyy% (yyyy, MM, dd, hh, mm, ss)." },
  { term: "%time%", desc: "When the name was made, as 14-03-59." },
  { term: "%seed%", desc: "The seed the last WP Context rolled on, so a file tells you how to make it again." },
  { term: "%frame%", desc: "The frame number in a WP Context Loop, with zeros in front once there are ten or more (01, 02 …). Outside a loop it leaves nothing." },
  { term: "%width%, %height%", desc: "The picture's size. Save Image fills these in, so other save nodes may print them as written." },
];

const recipes = [
  { term: "$character/$outfit_$style", desc: "One folder per character, the rest in the name." },
  { term: "%date%/%time%_$model_name", desc: "One folder per day, and which model made it." },
  { term: "$scene/%frame%_$pose", desc: "A loop's frames in order inside one folder." },
  { term: "$text/%seed%", desc: "No Context at all: wire a checkpoint's name, or any text, into text." },
];
</script>

<template>
  <DocPage
    group="Nodes"
    title="WP File Name"
    icon="pi pi-file-edit"
    tone="node"
    node-id="WP_FileName"
    blurb="Names saved images after what the run picked, with folders, dates and seeds."
  >
    <DocSection title="What it does">
      <p>
        Save Image calls everything <code>ComfyUI_00001_</code>. This node writes a name from your
        <VarToken>$variables</VarToken> instead, such as
        <code>Mira/red-coat_film-noir</code>. A picked value can hold commas, quotes, slashes and
        prompt weights that a file name can't, so each one is tidied first.
      </p>
      <DocUseWhen
        :good="[
          'Sorting images into folders by character, model or day',
          'Seeing what a file is without opening it',
          'Naming files without any other WP node, from one text input',
        ]"
        :better="[
          'Prompts: WP Prompt Assembler keeps the text as it is',
          'Labels on the picture itself: WP Label & Grid',
        ]"
      />
      <DocAnnotated
        src="images/docs/wp-file-name.png"
        ratio="1720 / 860"
        caption="Nine loop frames saved with a name each: the place is the folder, then the frame number, the time of day and the shot. Last run lists the names."
      />
    </DocSection>

    <DocSection title="Set it up">
      <ol>
        <li>Wire the last WP Context's <code>context</code> into WP File Name (it can also feed the
          Assembler).</li>
        <li>Write the name. Type <code>$</code> or press <b>Variable</b> for a variable, and
          <code>/</code> for a folder.</li>
        <li>Wire <code>name</code> into Save Image's <code>filename_prefix</code>.</li>
      </ol>
      <p>
        The preview shows the name the next run gives. Save Image adds the number
        (<code>_00001_</code>) itself, so nothing is ever overwritten.
      </p>
    </DocSection>

    <DocSection title="The controls">
      <DocFields node="WP_FileName" group="controls" />
    </DocSection>

    <DocSection title="Date, seed and size words">
      <DocKeyList :items="words" />
    </DocSection>

    <DocSection title="Names to start from">
      <DocKeyList :items="recipes" />
    </DocSection>

    <DocSection title="How a value is tidied">
      <ul>
        <li>Characters a file name can't hold, line breaks, prompt weights and LoRA tags go. A
          slash inside a value never makes a folder; only one you type does.</li>
        <li>An empty value leaves together with its separator, so
          <code>$character_$hat_$style</code> without a hat is <code>Mira_noir</code>.</li>
        <li>You can put <code>_</code> right after a variable: <code>$outfit_</code> reads
          <VarToken>$outfit</VarToken>, unless something sets a variable named with the
          underscore.</li>
        <li>Names Windows keeps for itself (<code>CON</code>, <code>NUL</code> …) get a
          <code>_</code> in front, and a name that comes out empty is <code>ComfyUI</code>.</li>
        <li>Variables hidden from the prompt with the globe button can be used here.</li>
      </ul>
    </DocSection>

    <DocSection title="In a loop">
      <p>
        In a WP Context Loop every frame gets its own name, in the frames' order. A sampler that
        makes several images per frame numbers them under that frame's name. Save before any node
        that joins the frames into one batch, or Save Image writes the whole batch once per name.
      </p>
      <Banner tone="info" note>
        After <DocRef id="wp-image-filter" />, wire the Filter's <code>context</code> output into
        this node, not the one before it. Otherwise the names still count the images you dropped
        and no longer match.
      </Banner>
    </DocSection>

    <DocSection title="Works with">
      <CrossLinks
        :links="[
          { id: 'wp-context', label: 'WP Context', icon: 'pi pi-sitemap', tone: 'node' },
          { id: 'wp-prompt-assembler', label: 'WP Prompt Assembler', icon: 'pi pi-align-left', tone: 'node' },
          { id: 'wp-image-filter', label: 'WP Image Filter', icon: 'pi pi-filter', tone: 'node' },
          { id: 'wp-model-info', label: 'WP Model Info', icon: 'pi pi-microchip', tone: 'node' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import DocUseWhen from "../../../components/docs/DocUseWhen.vue";
import Banner from "@/kit/Banner.vue";
import DocAnnotated from "../../../components/docs/DocAnnotated.vue";
import DocKeyList from "../../../components/docs/DocKeyList.vue";
import DocFields from "../../../components/docs/DocFields.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
import DocRef from "../../../components/docs/DocRef.vue";

const presets = [
  { term: "Gentle", desc: "Only tidies spaces and commas: doubled spaces, spaces at the ends and before a comma, doubled commas and empty slots between them (blurry, , lowres becomes blurry, lowres). The safest choice." },
  { term: "Balanced", desc: "Also removes empty brackets, tidies LoRA tags and stray punctuation, and drops exact duplicate tags. None of these change what the prompt means. A good default." },
  { term: "Aggressive", desc: "Also merges stacked weights and drops near-duplicates: the same words up to plurals and a leading a, an or the (\"a knight\", \"knight\" and \"knights\" keep the first), or tags 90% alike letter by letter, which includes the same tag at another weight. Now and then it removes something you meant to keep." },
  { term: "Custom", desc: "Shown when you've switched single rules away from the preset." },
];

const syntaxRules = [
  { term: "Empty groups", desc: "Removes brackets with nothing inside: (), [], ( , ), (:1.2), and groups left empty once those go. red (), dress becomes red, dress. The usual cause is a weighted reference that printed nothing: (@{hat}:1.2) becomes (:1.2). On from Balanced." },
  { term: "Merge weights", desc: "Folds stacked weights into one group by multiplying them, as ComfyUI does (a bare ( ) counts as 1.1): ((a:1.1):1.2) becomes (a:1.32), (((a))) becomes (a:1.33), and (a:1.0) becomes plain a. Only merges when the inner group is everything inside the outer one, rounds to 2 decimals, and never touches [ ]. On in Aggressive." },
  { term: "LoRA spacing", desc: "Tidies <lora:…> tags (and lyco, locon, hypernet, <embedding:…>): < lora : x : 0.8 > becomes <lora:x:0.8>, and girl<lora:x:1> becomes girl <lora:x:1>. Spaces inside a file name stay. On from Balanced." },
];
</script>

<template>
  <DocPage
    group="Nodes"
    title="WP Prompt Cleaner"
    icon="pi pi-ban"
    tone="node"
    node-id="WP_PromptCleaner"
    blurb="Tidy a prompt before the sampler: drop duplicates and stray commas, fix brackets and LoRA tags, and block words you never want."
  >
    <DocSection title="What it's for">
      <p>
        Wire a prompt, usually from a <b>WP Prompt Assembler</b>, into the Cleaner. It tidies
        spaces, empty brackets, stacked weights and LoRA tags, drops duplicate tags, and removes
        words on your blocklist. The clean text goes on to CLIP Text Encode. It needs no Context.
      </p>
      <DocUseWhen
        :good="[
          'Removing duplicates and near-duplicates after the Assembler',
          'Merging weights, spacing LoRA tags, blocking words',
        ]"
        :better="[
          'Fixing a pack: if it often removes something, fix the option that wrote it',
        ]"
      />
      <Banner tone="info" note>
        Never blocklist or fuzzy-dedupe a LoRA's trigger words, or the LoRA stops working. The
        blocklist matches whole words, so list every form of a word you block (see
        <DocRef id="adult-packs" />). For prose prompts use text mode on Gentle: tags mode splits on
        commas, so it would split sentences.
      </Banner>
      <DocAnnotated
        src="images/docs/wp-prompt-cleaner.png"
        ratio="1720 / 860"
        caption="A messy tag list and negative go into WP Prompt Cleaner and come out without the doubled tags, empty brackets and stray commas. Each rule counts its fixes, and Last run sums them up; click it for the before and after."
      />
    </DocSection>

    <DocSection title="Inputs and outputs">
      <DocFields node="WP_PromptCleaner" group="ports" />
    </DocSection>

    <DocSection title="Mode">
      <p>
        <b>Tags</b> is for comma-separated tag lists, the usual SD style: the Cleaner works tag by
        tag. <b>Text</b> is for sentences: tag rules such as duplicate removal are off, and the
        blocklist removes just the word, not the whole phrase.
      </p>
    </DocSection>

    <DocSection title="JSON prompts">
      <p>
        When the text is a JSON prompt (from a WP Prompt Assembler set to JSON, or any other node),
        the Cleaner sees that by itself. Each rule then works inside each value on its own, so
        nothing breaks the JSON and a word used in two places is not a duplicate. Names, numbers,
        colors written <code>#RRGGBB</code>, and the values under <code>text</code> (words to
        letter in the image) and <code>type</code> are never changed. A value a rule empties leaves
        with its name. JSON values are usually sentences, so <b>Text</b> mode suits them best.
      </p>
      <p>More in <DocRef id="howto-json-prompts" />.</p>
    </DocSection>

    <DocSection title="Presets">
      <DocKeyList :items="presets" />
    </DocSection>

    <DocSection title="Prompt syntax rules">
      <p>
        Three rules read brackets and tags the way ComfyUI does. They work in both modes and run
        first, so anything they leave behind is tidied in the same run.
      </p>
      <DocKeyList :items="syntaxRules" />
      <Banner tone="info" note>
        Escaped <code>\(</code> <code>\)</code> stay literal, LoRA and embedding names are never
        edited, and if the brackets don't balance the bracket rules leave the prompt exactly as
        written.
      </Banner>
    </DocSection>

    <DocSection title="Cleaning the negative">
      <p>
        With a negative wired in, one Cleaner cleans both. The rule list gets a second column of
        tick boxes for the negative. It follows the prompt column, except near-duplicate removal
        and the blocklist are off: near-duplicates in a negative are usually on purpose, and
        blocked words often belong in a negative.
      </p>
      <p>
        <b>Drop negative tags also in prompt</b> (off by default) removes a tag from the negative
        when the prompt asks for it too, since the model can't both draw it and avoid it. Either
        way, the Last run strip names the tags the two share on an amber line of their own.
      </p>
    </DocSection>

    <DocSection title="Last run">
      <p>
        After a run, the <b>Last run</b> strip at the bottom of the node says how many rules changed
        the prompt and what they dropped. Click it to open the last run in a window:
      </p>
      <ul>
        <li>
          <b>Before and After</b> side by side, with removed tags struck through in red and added
          ones in green. In tags mode whole tags are compared, so <code>((silver hair))</code> →
          <code>(silver hair:1.21)</code> reads as one tag out and one in.
        </li>
        <li>
          <b>One line per rule that changed something</b>, in the order they ran. Open a line to see
          that rule's own before and after, and why it fired: a dropped duplicate beside the tag it
          repeats, a near-duplicate beside the tag it is close to (and how close), a blocked tag
          beside the blocklist entry it matched. The cause is marked in blue in the text.
        </li>
        <li>
          <b>Prompt / Negative</b> switches sides when the run cleaned a negative too; the negative
          side also lists tags the prompt has as well. <b>Copy cleaned text</b> copies the side you
          are on.
        </li>
      </ul>
      <p>
        Each rule runs once per run, in the order of the list (bracket and LoRA rules first,
        then whitespace, punctuation, tag dedupe, fuzzy dedupe, blocklist), and each works on what
        the one before left. So a rule can count 0 because an earlier one already fixed it: the
        empty slot in <code>blurry, , lowres</code> goes with whitespace, leaving punctuation
        nothing. Duplicate removal never touches <code>BREAK</code> or <code>AND</code>, and
        punctuation keeps emoticon tags such as <code>:3</code> and <code>-_-</code>.
      </p>
      <p>
        It's the quickest way to check a pack: if a rule keeps removing the same thing, fix the
        option that wrote it.
      </p>
      <p>
        A JSON prompt is laid out over several lines in this window; <b>Copy cleaned text</b> copies
        it as the node wrote it.
      </p>
    </DocSection>

    <DocSection title="Blocklist">
      <p>
        Add words or phrases you always want removed. Two modes:
      </p>
      <ul>
        <li>
          <b>List:</b> words separated by commas or new lines; capitals don't matter. In Tags mode
          the whole tag with the word goes; in Text mode just the word.
        </li>
        <li>
          <b>Regex:</b> one pattern per line; capitals don't matter. A broken pattern is skipped
          and named in the run stats.
        </li>
      </ul>
      <Banner tone="info" note>
        Hover a rule for what it does. After a run, the count next to each rule shows what it
        removed.
      </Banner>
    </DocSection>

    <DocSection title="Works with">
      <CrossLinks
        :links="[
          { id: 'wp-prompt-assembler', label: 'WP Prompt Assembler', icon: 'pi pi-align-left', tone: 'node' },
          { id: 'negatives', label: 'Negatives', icon: 'pi pi-minus-circle', tone: 'neutral' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

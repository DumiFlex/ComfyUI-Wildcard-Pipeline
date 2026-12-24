<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import Banner from "@/kit/Banner.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
</script>

<template>
  <DocPage
    group="AI assistant"
    title="Organize and import"
    icon="pi pi-folder"
    tone="neutral"
    blurb="Sort your library into categories, tags and ratings, reword a whole bundle, tidy an imported wildcard pack, and decide whether the assistant may delete."
  >
    <DocSection title="Organize the library">
      <ol>
        <li>Select up to 60 modules or bundles in any library list.</li>
        <li>Press <b>Organize with AI</b> in the selection bar. Type a note first to steer it if
          you like ("one category per subject").</li>
        <li>Review the suggestions: a <b>category</b>, <b>tags</b> to add or remove, and a
          <b>content rating</b> change (Safe or NSFW) where the content calls for it. Each comes with
          a short reason.</li>
        <li>Click a chip to leave that change out, or untick an item. <b>Apply</b> saves right away,
          and the toast that follows has <b>Undo</b>.</li>
      </ol>
      <p>
        It reuses your categories and tags where they fit; new ones are dashed and created when you
        apply. Bundles have no category. Only items that would change are listed.
      </p>
      <p>
        A note that names what to change keeps it to that: "organize these with categories" only
        moves categories, "retag these" only changes tags, "fix the ratings" only ratings, and "no
        tags" leaves tags alone. Describe reads its note the same way: "just a description" leaves
        the tags, "retag it" the description.
      </p>
      <p>
        In the chat you can also ask for this directly: "make a Weather category", "rename Clothes to
        Outfits", "rename #warm to #cozy". Renaming a tag to one you already have merges the two.
      </p>
    </DocSection>

    <DocSection title="Make a version of a bundle">
      <p>
        <b>Make a version</b> in a saved bundle's editor rewords the whole bundle at once: "For Flux:
        plain phrases instead of tags", "Make it all winter". You can also ask for it in the chat.
      </p>
      <ol>
        <li><b>Say how it should differ</b> and press <b>Plan it</b>. The plan names the version, sets
          a guide for every item and ticks the items that need new words. Change any of it.</li>
        <li><b>Write</b> goes through the ticked items, several at once when the server can. Each text
          shows old and new; untick one to keep the old wording, or write an item again with a note.
          You can close the window while it writes.</li>
        <li><b>Rules and test</b> lists the rules that moved along, runs both versions on 60 seeds and
          shows one prompt before and after.</li>
        <li><b>Save a copy</b> makes a new bundle and new items for what changed; the rest stays shared
          with the original. <b>Change this bundle</b> rewrites the items in place, also in other
          bundles that hold them, which it names. The toast has <b>Undo</b>.</li>
      </ol>
      <ul>
        <li>Only wording changes: options, weights, tags, variables, references and the run order stay.
          A new text that drops or adds a <code>$variable</code> or <code>@</code> reference is asked
          for once more, then the old wording stays and the item says why.</li>
        <li>A constraint rule or derivation test that names an option follows its new text without the
          AI. A test no wording can keep ("contains red" over texts that no longer share a word) is
          split up or listed as a note.</li>
        <li>The wildcards a bundle reaches through <code>@</code> and the template that prints it are
          part of the plan too.</li>
        <li>On some seeds a reference may roll another option, because its roll depends on the words
          beside it. The odds are the same.</li>
      </ul>
    </DocSection>

    <DocSection title="Check a wildcard pack before you import it">
      <p>
        <b>Check with AI</b> sits on the review step of <b>Import / Export → Wildcard packs</b>. The
        converter still does the conversion; the assistant reads samples of the result and lists
        suggestions. Nothing is imported until you continue.
      </p>
      <ul>
        <li><b>Repaired lines.</b> Lines marked <b>Needs a look</b> get a version that works here: a
          reference to a missing list points at one you have, a leftover command goes. Each repair is
          checked: it must be valid, keep the line's references and most of its words, and add almost
          nothing.</li>
        <li><b>Clearer names</b> for wildcards ("hats_v2" becomes "Hats") and for tag groups
          ("clothes (2)" becomes "era"). References follow.</li>
        <li><b>Lists that look like one</b>, such as hair_red and hair_blonde, and merged lists that
          don't belong together. These start unticked, since they change the pack's shape.</li>
        <li><b>A short summary</b>: what the pack makes and which wildcards to start with.</li>
      </ul>
      <p>
        Tick what you want and press <b>Use suggestions</b>: the pack converts again with them, and
        <b>Undo</b> takes them back. A big pack goes out in small requests; one check reads up to 400
        lines that need a look and the 300 wildcards that matter most.
      </p>
    </DocSection>

    <DocSection title="Tidy up an imported wildcard pack">
      <p>
        Packs imported in <b>Import / Export → Wildcard packs</b> arrive as flat lists. After the
        import, press <b>Tag and connect with AI</b>. The chat opens and asks the assistant to tag
        the options, group the tags, link the lists with constraints (with a fallback where a rule
        could leave a list empty), gather them into a bundle and run a test. Every change is a card;
        the option text stays as it was.
      </p>
    </DocSection>

    <DocSection title="Permissions">
      <p>Both switches are in <b>Settings › AI assistant › Permissions</b>, off by default. The assistant can't change them.</p>
      <ul>
        <li><b>Let the assistant delete items.</b> The chat can then propose deleting modules,
          bundles, templates, categories and tags, up to 10 per card. The card says what uses each
          item and asks you to confirm. Undo brings everything back at the same ids, so references
          work again. Saved workflows keep their own copy of a deleted module.</li>
        <li><b>Apply small changes automatically.</b> New descriptions, tags and categories are
          applied without a click; the card says <b>Applied automatically</b> and keeps its Undo.
          Ratings, content changes, renames and deletes always wait for you.</li>
      </ul>
      <Banner tone="info" note>
        Describe on an item's Identity card writes its description and tags one item at a time. See
        Draft with AI.
      </Banner>
    </DocSection>

    <DocSection title="Works with">
      <CrossLinks
        :links="[
          { id: 'ai-chat', label: 'Chat', icon: 'pi pi-comments', tone: 'neutral' },
          { id: 'ai-drafts', label: 'Draft with AI', icon: 'pi pi-pencil', tone: 'neutral' },
          { id: 'wildcard', label: 'Wildcard', icon: 'pi pi-sparkles', tone: 'wildcard' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

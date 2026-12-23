<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import DocImage from "../../../components/docs/DocImage.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
</script>

<template>
  <DocPage
    group="How to"
    title="Go back to an earlier version"
    icon="pi pi-history"
    tone="neutral"
    blurb="See what changed since an earlier save of a module, and put all of it or one option back."
  >
    <DocSection title="See what changed">
      <p>
        Every save of a wildcard, fixed values, combine, derivation or constraint keeps the version
        it replaces. So does a change from an assistant card or a community update. Open the module
        and press <b>History</b> at the bottom of its editor.
      </p>
      <DocImage
        src="images/docs/version-history.png"
        ratio="1720 / 860"
        caption="Version history: each save says what is different now, and the picked one lists the options, tags and details that changed."
      />
      <ul>
        <li>Each save in the list says what is different now, for example "2 options added,
          description changed".</li>
        <li>The right side shows only what changed since then: options, values, rules, tag groups,
          and the name, description, category and tags.</li>
        <li>It compares with what is in the editor, including changes you haven't saved yet.</li>
        <li><b>Show saved data</b> shows the stored version as JSON.</li>
      </ul>
    </DocSection>

    <DocSection title="Put it back">
      <ul>
        <li><b>Restore this version</b> puts all of it in the editor.</li>
        <li><b>Restore only the content</b> leaves the name, description, category and tags as they
          are; <b>Restore only the details</b> does the opposite.</li>
        <li>In a wildcard, the arrow at the end of a line puts back that one option.</li>
      </ul>
      <p>
        Nothing is stored until you press <b>Save</b>, and saving keeps the version you had, so you
        can go back again.
      </p>
    </DocSection>

    <DocSection title="Ask the assistant">
      <p>
        "What did I change in @Outfit?" lists the changes, and "put yesterday's version of
        @Outfit back" or "bring back only the old tags" makes a card you apply or skip.
      </p>
    </DocSection>

    <DocSection title="How many are kept">
      <p>
        The last ten saves. A very large module keeps fewer, but always at least three, so your
        library stays quick to load. Bundles and prompt templates keep no earlier versions, and
        versions are never published to the community.
      </p>
    </DocSection>

    <DocSection title="Related">
      <CrossLinks
        :links="[
          { id: 'ai-chat', label: 'Chat', icon: 'pi pi-comments', tone: 'neutral' },
          { id: 'wildcard', label: 'Wildcard', icon: 'pi pi-sparkles', tone: 'wildcard' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

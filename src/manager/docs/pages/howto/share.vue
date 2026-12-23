<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import Banner from "@/kit/Banner.vue";
import DocRef from "../../../components/docs/DocRef.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
import VarToken from "../../../components/docs/VarToken.vue";
</script>

<template>
  <DocPage
    group="How to"
    title="Share a pack or workflow"
    icon="pi pi-share-alt"
    tone="neutral"
    blurb="Send someone a link to your workflow or a whole pack, or a file of modules."
  >
    <DocSection title="Share a workflow">
      <p>
        Right-click the empty canvas → <b>WP: Share this workflow</b> (or <b>Extensions</b> ›
        <b>Wildcard Pipeline</b> in ComfyUI's menu). The Share window opens with a copy of the open
        workflow, for people with the link or for everyone, and you can add pictures of what it
        makes.
      </p>
      <ul>
        <li><b>Keys and passwords are taken out</b> of the copy, and folders are cut from file
          paths. The window names what was removed. Your own workflow is not changed.</li>
        <li>It also lists what stays in: names of your pictures, notes and web addresses. Your
          prompts and settings stay in too. To leave something out, change it and share again.</li>
        <li>Share the same workflow again to send a new version under the same link.</li>
        <li><b>Open in ComfyUI</b> on a shared workflow opens it in a new workflow tab. The ones you
          have open stay as they are, and nothing runs until you press Run.</li>
      </ul>
      <p>
        Or save the workflow in ComfyUI as usual and send the file, which holds everything as it is,
        keys too. Every row on a WP Context is a
        copy of the module, so the workflow runs on another machine even if that library is
        empty.
      </p>
      <ul>
        <li>An <VarToken kind="ref">@{…}</VarToken> reference looks on the node first, then in the
          library. Keep every wildcard a reference needs on the node (switched off is fine) and it
          works anywhere.</li>
        <li>The person you send it to sees <b>missing</b> on rows they don't have. Right-click →
          <b>Save to library</b> adds them.</li>
        <li>Per-frame changes and the loop's settings are saved in the workflow too.</li>
      </ul>
    </DocSection>

    <DocSection title="Share modules as a file">
      <ol>
        <li>In the manager open <b>Import / Export</b> → <b>Export</b>.</li>
        <li>Tick what to share: the whole library, a kind, or single modules and bundles.
          <b>Select with dependencies</b> adds the wildcards they reference.</li>
        <li>Download the file and send it.</li>
      </ol>
      <p>
        To bring one in, use the <b>Import</b> tab: pick the file or paste its text, choose what to
        add, and decide what happens when a name already exists. An import can be undone from the
        message that follows.
      </p>
    </DocSection>

    <DocSection title="Share with people who don't use Wildcard Pipeline">
      <p>
        <b>Wildcard files (.zip)</b>, next to Export, writes the same picks as plain <code>.txt</code>
        wildcard files that Dynamic Prompts, Impact Pack, Prompt-PostProcessor, Easy-Use and
        A1111/Forge read: one file per wildcard, one option per line, in a folder named after what
        you picked. Use them as <code>__folder/name__</code>.
      </p>
      <ul>
        <li>References to other wildcards become <code>__folder/name__</code>, and
          <code>$hair</code> becomes <code>__folder/hair__</code>. In those tools that is a new
          pick, not the same one.</li>
        <li>Uneven weights become repeated lines, since those tools pick lines evenly.</li>
        <li>Fixed values and combines get a one-line file each, templates go in
          <code>templates/</code>.</li>
        <li>Rules (derivations, constraints), tags, the chance of nothing, fallbacks and negatives
          on options have no plain form. The zip's <code>README.md</code> lists what changed in
          each file.</li>
      </ul>
      <p>The community site offers the same download on every pack.</p>
    </DocSection>

    <DocSection title="Share by link, or with everyone">
      <p>
        On a module or bundle, <b>Share</b> opens the Share window; the Export tab has the same
        button for a selection. Everything the item uses travels with it in one pack: wildcards
        it references, bundles inside a bundle, and their categories. The window says how many
        that is before you send it.
      </p>
      <ol>
        <li>Pick who gets it. <b>People with the link</b> keeps it out of every list and search;
          <b>Everyone</b> also puts it in the <b>Community</b> tab.</li>
        <li>Check the title, the example prompts, the description and the rating, then press
          <b>Get link</b>. The first time, you sign in to the community site there.</li>
        <li>Copy the link and send it. <b>List it for everyone</b> makes it public later, and you
          can add pictures.</li>
      </ol>
      <p>
        Share the same item again to send an update: the link stays the same, and people who have
        it are offered the new version. The assistant can write the description, tags and change
        note for you: ask it to "write a community post for" the item.
      </p>
      <Banner tone="info" note>
        A pack that uses a newer feature asks people on an older version to update before it
        installs, so nothing gets dropped on the way.
      </Banner>
    </DocSection>

    <DocSection title="Install and update a pack">
      <p>
        Someone sent you a link? Press <b>Add to ComfyUI</b> on its page: the post opens in your
        own <b>Community</b> tab. The first time, the page asks where your ComfyUI runs (usually
        <code>127.0.0.1:8188</code>). Or paste the link here, under <b>Import / Export</b> ›
        <b>Paste JSON or a link…</b>. Both work for posts only people with the link can see.
      </p>
      <p>
        <b>Install</b> in the Community tab adds the item with everything it needs. Things you
        already have are left alone, and you are only asked about ones that differ from yours.
      </p>
      <p>
        When the author sends a new version, the item shows <b>v2 available</b>. <b>Update in
        place</b> replaces it and the items that came with it, and keeps what you had in each
        module's version history. An item that follows another post is left as it is.
      </p>
    </DocSection>

    <DocSection title="Coming from A1111 or Forge">
      <p>Text and YAML wildcard packs import directly: see <DocRef id="wildcard-import" />.</p>
    </DocSection>

    <DocSection title="Related">
      <CrossLinks
        :links="[
          { id: 'bundles', label: 'Bundles', icon: 'pi pi-box', tone: 'bundle' },
          { id: 'wildcard-import', label: 'Import wildcard packs', icon: 'pi pi-download', tone: 'wildcard' },
          { id: 'pack-structure', label: 'Recommended pack structure', icon: 'pi pi-th-large', tone: 'neutral' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

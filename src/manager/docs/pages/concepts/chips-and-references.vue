<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import Banner from "@/kit/Banner.vue";
import DocKeyList from "../../../components/docs/DocKeyList.vue";
import DocRef from "../../../components/docs/DocRef.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
import VarToken from "../../../components/docs/VarToken.vue";

const chipStates = [
  {
    term: "Resolved",
    desc: "The chip points at something real. A ref chip is tinted with the colour of the module it points at (violet ✦ for a wildcard) and hovering it shows the target's id and option count.",
  },
  {
    term: "Filtered",
    desc: "A resolved ref chip that narrows its pool. A funnel icon means it carries a sub-category filter, a ban icon means it excludes the null option. Hover shows the filter as it reads and how many options still match, e.g. \"3 of 8 options match\". Click the chip to edit the filter.",
  },
  {
    term: "Broken",
    desc: "A red chip with a ? icon: the reference points at a module id that isn't in your library (a placeholder, a deleted module, or one never imported here). Hover shows the name it carries, when the reference stored one. Click it to point it at another module. The editors also outline the field and mark its row (an option, a derivation branch) in red, so you can find it in a long table. At run time it produces nothing and the run reports a \"Reference not found\" warning.",
  },
];
</script>

<template>
  <DocPage
    group="How it connects"
    title="Chips & references"
    icon="pi pi-tag"
    tone="neutral"
    blurb="How text fields show $variables and @{…} references, what a red chip means, and how to write a tag filter (not, and, or, brackets)."
  >
    <DocSection title="Variables and chips">
      <p>
        Text fields that understand pipeline syntax colour what they recognise. Two kinds of
        token matter here:
      </p>
      <ul>
        <li>
          <b>Variables</b> (<VarToken>$mood</VarToken>, <VarToken>$outfit.SHOES</VarToken>) read a
          variable from the Context. They are ordinary text in their own colour, wherever
          variables can be read: combine and derivation text and the Prompt Assembler template.
          You edit them like any other word. Each name keeps the same colour everywhere, so
          <VarToken>$mood</VarToken> in a combine matches the one in the Assembler's variable
          strip. Hover one to see which module writes it, or that it binds at runtime.
        </li>
        <li>
          <b>Ref chips</b> (<VarToken kind="ref">@{abcd1234#Mood}</VarToken>) embed a fresh pick
          from another module. They appear where references work: wildcard options, derivation
          actions and combine templates. A chip shows the target's name, not its id, and it is one unit: the caret steps
          over it in one move and Backspace deletes it whole, so you can't half-delete a reference
          and leave broken syntax behind.
        </li>
      </ul>
      <p>
        Under the chip the field still stores plain text. Copying a chip copies its syntax, and
        pasting that syntax anywhere turns back into the same chip.
      </p>
    </DocSection>

    <DocSection title="The three states">
      <DocKeyList :items="chipStates" />
      <Banner tone="info" note>
        In the library a variable never turns red just because nothing sets it yet: an Injector,
        a loop or an earlier Context may set it when it runs. Its hover says <i>binds at
        runtime</i>. On the canvas, where the wiring is known, a name nothing before it sets gets
        a red wavy underline (hover: <i>no upstream producer</i>). So does
        <VarToken>$outfit.SHOES</VarToken> when SHOES isn't an accepts group, because it would
        print nothing.
      </Banner>
    </DocSection>

    <DocSection title="Inserting variables and chips (and placeholders)">
      <p>
        Type <b>$</b> to open the variable list, or <b>@</b> to open the module list. Keep typing
        to narrow the list, then pick with Enter or a click.
      </p>
      <p>
        Picking a wildcard that has sub-categories (or a null option) opens a second step, the
        <b>filter picker</b>, where you can type a filter expression and tick <b>Exclude null</b>.
        Press Enter to insert the chip, or leave the expression empty for an unfiltered
        reference. You can reopen the same picker later by clicking the chip.
      </p>
      <p>
        <b>Placeholders.</b> To use a variable nothing produces yet, type
        <VarToken>$</VarToken> and the name, e.g. <VarToken>$lighting</VarToken>, then a space or
        a comma (or press Enter when the list is empty). The name is
        filled in by
        whatever module later writes <VarToken>$lighting</VarToken>. Until then it prints nothing
        and the Assembler marks it as missing, which is a handy to-do marker while you build a
        template ahead of its modules.
      </p>
      <p>
        <b>Module placeholders.</b> The same works for a module you haven't built yet. Type
        <b>@</b> and the name, e.g. <code>@castle</code>. When no module has that name, the last
        row of the list is <b>Placeholder @castle</b>. Pick it to insert a red broken chip under
        that name. The row it sits in is marked red too, and the list view shows its warning
        triangle, so it can't be forgotten. Once the module exists, click the chip and point it
        at the module.
      </p>
    </DocSection>

    <DocSection title="@{uuid#name:filter} versus plain @name">
      <p>
        A reference is always written with braces and the target's 8-character id. Typing
        <code>@name</code> does <b>not</b> make a reference: it stays literal text and goes into
        the prompt as written. Use the <b>@</b> list to insert the chip and the editor writes the
        full form for you. The long form has four segments, and only the id is required:
      </p>
      <table class="wp-doc-syntax-table">
        <thead>
          <tr>
            <th>Segment</th>
            <th>Example</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>id</td>
            <td><VarToken kind="ref">@{abcd1234}</VarToken></td>
            <td>The module's 8-character id. The reference follows the id, so renaming the
              wildcard never breaks it.</td>
          </tr>
          <tr>
            <td><code>#name</code></td>
            <td><VarToken kind="ref">@{abcd1234#Mood}</VarToken></td>
            <td>A remembered label. Only used for display, and to tell you what a broken chip used
              to point at.</td>
          </tr>
          <tr>
            <td><code>:filter</code></td>
            <td><VarToken kind="ref">@{abcd1234#Mood:warm or calm}</VarToken></td>
            <td>Only options whose sub-categories satisfy the expression can be picked. Grammar
              below.</td>
          </tr>
          <tr>
            <td><code>!null</code></td>
            <td><VarToken kind="ref">@{abcd1234#Mood:warm!null}</VarToken></td>
            <td>Drops the wildcard's null option from the pool. Without it, the null option always
              stays in, whatever the filter says.</td>
          </tr>
        </tbody>
      </table>
      <p>
        Where a plain name is enough, reach for a variable instead: <VarToken>$mood</VarToken>
        reads the value a wildcard above already picked, while
        <VarToken kind="ref">@{…}</VarToken> rolls the referenced wildcard again, on the spot,
        from its (optionally filtered) pool.
      </p>
    </DocSection>

    <DocSection title="Writing a filter">
      <p>
        A filter is a short sentence of tag names joined by <code>not</code>, <code>and</code> and
        <code>or</code>. Each option is checked against its own tags and stays in when the
        sentence is true.
      </p>
      <table class="wp-doc-syntax-table">
        <thead>
          <tr>
            <th>Write</th>
            <th>Keeps options that</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>warm</code></td>
            <td>carry the <code>warm</code> tag</td>
          </tr>
          <tr>
            <td><code>not warm</code></td>
            <td>don't carry <code>warm</code> (options with no tags at all count)</td>
          </tr>
          <tr>
            <td><code>warm and bright</code></td>
            <td>carry both</td>
          </tr>
          <tr>
            <td><code>warm or cool</code> · <code>warm, cool</code></td>
            <td>carry either (a comma is short for <code>or</code>)</td>
          </tr>
          <tr>
            <td><code>not warm and (low or high)</code></td>
            <td>don't carry <code>warm</code>, and carry <code>low</code> or <code>high</code></td>
          </tr>
          <tr>
            <td><code>not (warm or cool)</code></td>
            <td>carry neither</td>
          </tr>
          <tr>
            <td><code>$model_variant</code></td>
            <td>carry the tag the variable holds when the prompt runs (e.g. <code>pony</code>),
              plus options with no tag from that tag's group</td>
          </tr>
        </tbody>
      </table>
      <ul>
        <li>
          <b>Order:</b> <code>not</code> goes first, then <code>and</code>, then
          <code>or</code>. So <code>a or b and c</code> means <code>a or (b and c)</code>. Use
          parentheses whenever you mean something else; they nest to any depth.
        </li>
        <li>
          <b>Operators are lowercase words.</b> Symbols like <code>!</code>, <code>&amp;</code> or
          <code>|</code> are not operators, and <code>!</code> is reserved for the
          <code>!null</code> flag. Write <code>not warm</code>, never <code>!warm</code>.
        </li>
        <li>
          <b>Tag names match exactly</b>, including case. A name can't contain spaces or any of
          <code>( ) ! , # : { } @ $</code>, and <code>and</code>, <code>or</code>,
          <code>not</code> and <code>null</code> are reserved.
        </li>
        <li>
          <b>A <code>$variable</code> is read when the prompt runs.</b> Its value is compared
          with the tags like a tag name, ignoring case and with spaces as <code>_</code>
          ("Light rain" finds <code>light_rain</code>). Options with no tag from the value's
          group stay, so untagged options work for every value. When the variable isn't set, or
          its value is no tag here, that part of the filter is left out and the run notes it.
          A multi-pick list keeps the options tagged with any of its picks. The match count is
          worked out before the variables.
        </li>
        <li>
          <b>Null is a flag, not a term.</b> To keep the null option out, tick Exclude null (the
          <code>!null</code> segment); writing <code>not null</code> in the expression is an error.
        </li>
      </ul>
      <p>
        The filter picker checks the expression as you type. It shows how the expression
        <b>reads as</b> (fully parenthesised where it matters), how many options match, and flags
        an unknown sub-category with a <i>did you mean</i> fix. If a valid filter matches no
        option, the reference prints nothing when you run and raises a
        <i>Filter matched no options</i> warning that lists the tags the wildcard actually
        has (see <DocRef id="warning-types" />).
      </p>
    </DocSection>

    <DocSection title="Works with">
      <CrossLinks
        :links="[
          { id: 'variable-pipeline', label: 'The $variable pipeline', icon: 'pi pi-share-alt', tone: 'neutral' },
          { id: 'wildcard', label: 'Wildcard', icon: 'pi pi-sparkles', tone: 'wildcard' },
          { id: 'wp-prompt-assembler', label: 'WP Prompt Assembler', icon: 'pi pi-align-left', tone: 'node' },
          { id: 'warning-types', label: 'Warning & conflict types', icon: 'pi pi-list', tone: 'neutral' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

<style scoped>
.wp-doc-syntax-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--wp-bg-1);
  border: 1px solid var(--wp-border);
  border-radius: var(--wp-radius-lg);
  overflow: hidden;
  font-size: 12.5px;
  margin: 8px 0 12px;
}
.wp-doc-syntax-table th {
  text-align: left;
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--wp-text-dim);
  font-weight: 600;
  padding: 9px 14px;
  background: var(--wp-bg-2);
  border-bottom: 1px solid var(--wp-border);
}
.wp-doc-syntax-table td {
  padding: 9px 14px;
  border-bottom: 1px solid var(--wp-border);
  vertical-align: top;
  color: var(--wp-text-muted);
  line-height: 1.55;
}
.wp-doc-syntax-table tr:last-child td { border-bottom: none; }
</style>

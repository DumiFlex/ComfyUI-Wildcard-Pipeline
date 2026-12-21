<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import DocUseWhen from "../../../components/docs/DocUseWhen.vue";
import Banner from "@/kit/Banner.vue";
import DocImage from "../../../components/docs/DocImage.vue";
import DocAnnotated from "../../../components/docs/DocAnnotated.vue";
import DocFields from "../../../components/docs/DocFields.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
import VarToken from "../../../components/docs/VarToken.vue";

</script>

<template>
  <DocPage
    group="Nodes"
    title="WP Toggles"
    icon="pi pi-check-square"
    tone="node"
    node-id="WP_Toggles"
    blurb="Several on/off switches in one node. Each writes a true/false $variable for rules and can have a BOOLEAN output."
  >
    <DocSection title="What it's for">
      <p>
        <b>WP Toggles</b> replaces a stack of Boolean nodes. Each toggle writes
        <VarToken>$its_variable</VarToken> as <code>true</code> or <code>false</code>, so a derivation
        can branch on it without a Context Injector, and can show a BOOLEAN output at the right of its
        row for a switch node (off for a new toggle: turn on <b>BOOLEAN output</b> in its window).
      </p>
      <DocAnnotated
        src="images/docs/wp-toggles.png"
        ratio="1720 / 860"
        caption="Hires fix is on and Quick preview off: their BOOLEAN outputs feed ComfyUI's If/Else Switch and two Preview as Text nodes, which print what the run sent (True, False, and the switch's pick). Detailer is off, so the text node wired into its dot is muted."
      />
    </DocSection>

    <DocSection title="When to use it">
      <DocUseWhen
        :good="[
          'Switches you flip by hand: use a LoRA, add a detailer, day or night',
          'Paths a rule picks between: $use_lora_character in a derivation',
        ]"
        :better="[
          'A switch a random pick should flip: a wildcard and WP Var → Bool',
        ]"
      />
    </DocSection>

    <DocSection title="Controls">
      <DocFields node="WP_Toggles" group="controls" />
    </DocSection>

    <DocSection title="Editing a toggle">
      <DocFields node="WP_Toggles" group="edit" />
      <Banner tone="info" note>
        Drag the grip to reorder: the row you drop beside opens a gap with a line. An indented
        line in a group's colour puts the toggle in that group (a folded one opens); a
        full-width line, just above a label or below the last row, puts it below the group, in no
        group. A label moves with its toggles and lands only between groups. Moving a row never
        re-points a wire: each output stays with its toggle.
      </Banner>
    </DocSection>

    <DocSection title="Icons and colours">
      <p>
        Give a toggle an icon and its own colours under <b>Looks</b> in its window: one for the
        icon, one for the name and one for the control itself, so Day can glow yellow and Night blue.
        On Buttons the colour lights up the On side while it's picked, and clicking the lit side
        flips the toggle too.
        A label's icon and colour buttons do the same for the group, and its toggles wear that
        colour on their left edge. The row at the top of the toggle's window shows each change
        before you press Done.
      </p>
    </DocSection>

    <DocSection title="Use a toggle in the prompt">
      <p>
        A toggle's variable is internal by default: rules read it, but the Assembler doesn't offer
        it, since <code>true</code> or <code>false</code> rarely belongs in a prompt. To print it, open
        the edit view and turn off the globe on its row. In Pick one, <b>Show in Assembler</b> does the
        same for the picked variable, so <VarToken>$time</VarToken> can print the picked toggle's
        <b>Value</b>.
      </p>
      <p>
        Give a toggle a <b>Value</b> and its variable holds that text while it is on and nothing
        while it is off: a Rain toggle with the Value "heavy rain" makes
        <VarToken>$rain</VarToken> print "heavy rain" or nothing. The switch itself is still there as
        <VarToken>$rain.bool</VarToken>, <code>true</code> or <code>false</code>, for rules and
        conditions. Its <b>Negative</b> goes with the variable while it is on, so an Assembler that
        prints <VarToken>$rain</VarToken> also sends "sunny, dry" to its negative output. A Value
        that reads a <VarToken>$variable</VarToken> brings that variable's negatives along too.
      </p>
      <p>
        In Any on a toggle can also say what to write while it is <b>off</b>: its <b>Off value</b>
        and <b>Off negative</b>. A Buttons toggle Anime / Real with the Value "anime style" and the
        Off value "photorealistic" writes one or the other, and each side's negative keeps the other
        look out. Leave them empty and off prints nothing, as before.
      </p>
    </DocSection>

    <DocSection title="Mute or bypass nodes">
      <p>
        Set a toggle's <b>When off</b> to <b>Mute</b> or <b>Bypass</b> and its row gets a dot on the
        left. Wire any node's output into it, or a <b>WP Node Group</b> to drive several. Turning the
        toggle off mutes or bypasses them; turning it on lets them run. Needs and Pick one count:
        a toggle that is off because of them drives its nodes off too. A toggle can do all of it at
        once: write <VarToken>$its_variable</VarToken>, send its BOOLEAN and mute or bypass. Once
        something is wired, an icon next to the name shows it: coloured while it is muting or
        bypassing, dim while not; hover it for the nodes. Click it to see them: the canvas glides to
        the wired node or group. When it drives several (a WP Node Group's nodes, or canvas groups
        you picked) the click opens a list: <b>All targets</b> frames them together, or pick one.
        The Bookmarks dock's Back takes you where you were.
      </p>
      <DocImage
        src="images/docs/wp-node-group.png"
        ratio="1720 / 752"
        caption="Two nodes in a group, wired into Detailer's dot. Detailer is off, so both are muted."
      />
      <Banner tone="info" note>
        This happens on the canvas, the moment the toggle flips, so the saved workflow keeps the
        modes. The wires to the dots never reach the run. An upstream value that sets a toggle
        changes its variable and output, not the modes.
      </Banner>
    </DocSection>

    <DocSection title="Lock rows of WP Context nodes">
      <p>
        In the toggle's window, open <b>Advanced</b>, set <b>When on</b> to <b>Lock seed</b> or
        <b>Lock value</b> and pick the rows in <b>Rows to lock</b>: any row of any WP Context on the
        canvas, named by the node's codename, its title and the row, with its module's icon. No
        wires. Constraints aren't listed (they have no seed to lock), and Lock value lists
        wildcards, and combines or derivations whose text has an @reference (it keeps what those
        references picked). Switching the toggle on locks those
        rows to what the last run did, as the row's own lock button would: Lock value keeps the
        option each wildcard picked (all picks of a multi-pick row), Lock seed keeps the seed. A run over several frames keeps each frame's pick or seed.
        Under a WP Context Loop a lock toggle has a switch per frame like any other toggle (see
        <b>Per frame in a Context Loop</b> below), and it locks on the frames it is on: on at Base,
        it locks every frame except the ones you switched off; off at Base and on for frame 3, it
        locks frame 3 alone, from frame 3's pick or seed. Flip it on another frame and that frame
        locks (or lets go) too, without touching the others.
        Switching it off unlocks only the rows this toggle locked. A row you locked by hand, or
        another toggle did, is left alone both ways, and clicking a row's lock yourself makes it
        yours again.
      </p>
      <p>
        A lock icon next to the name shows the setting, lit while it holds. Click it to see the
        row: the canvas glides to its WP Context and the row blinks; with several rows it opens a
        list to pick from. When a picked row or
        its whole node is gone, the row gets a red lock, the node a red badge and a
        <b>Remove missing targets</b> button, and queueing a run warns you; the rest still lock.
        Run the workflow once before switching a lock on, so there is a last run to keep.
      </p>
    </DocSection>

    <DocSection title="Pick one">
      <p>
        One toggle is on. Which one, first match wins: the toggle the upstream picked variable
        names (with <b>Upstream can pick</b>), then the first toggle upstream set to a yes word,
        then the first one you switched on. The picked variable gets the toggle's
        <b>Value</b>, or its name; it is internal unless <b>Show in Assembler</b> is on. A toggle's
        <b>Negative</b>, under its Value, goes with the picked variable: an Assembler that prints it
        sends those words to its negative output. All rows share one look here:
        the <b>Style</b> next to those boxes picks Radio (the default), Chip, Switch or Check, so a
        toggle's own Style and Needs are hidden.
      </p>
      <p>
        By default you can also switch the picked toggle off, so none is on. Tick
        <b>Always one on</b> to make the group work like radio buttons: one toggle is always on,
        clicking it again does nothing, and you switch by picking another. With none on (or when you
        tick it), the first toggle is picked.
      </p>
    </DocSection>

    <DocSection title="Per frame in a Context Loop">
      <p>
        Put WP Toggles after a WP Context Loop and a <b>Frame</b> bar shows on top, like WP Seeds'.
        Empty (<b>Base</b>) is what every frame uses. Pick a frame in the Loop's <b>Edit
        frame</b> and every node shows it; pick one in this bar and only this node does, until the
        Edit frame is picked again. The rows show that frame: a switch you
        flip now goes into that frame only. Each row ends with a small frame icon, like the lock at
        the end of a WP Seeds row: amber means this frame has its own switch (click it to put the
        frame back on Base), dim means the frame uses Base. The bar counts the rows with their own
        switch on the frame shown. On Base, the icon stays quietly amber on rows that have a switch
        of their own on some frame (its tooltip names the frames), since a change on Base doesn't
        reach them. On Base, a row with nothing to show there leaves no empty gap. Pick one works
        the same: picking a toggle on frame 3 picks it for frame 3 only, the frame counts once, and
        putting it back on Base puts the whole pick back.
      </p>
      <p>
        A toggle that mutes or bypasses acts on the whole graph (a node runs for every frame or for
        none), so it has one switch for every frame: on a frame it shows a globe and a flip changes
        Base. A lock toggle is per frame: it locks its rows on the frames it is on.
      </p>
      <p>
        A WP Toggles node with no context wire (only lock toggles, mute or bypass switches, or
        BOOLEAN outputs into switch nodes) gets the Frame bar too. It follows the Loop that drives
        the WP Context nodes its lock toggles point at, else the workflow's one Context Loop. Such a
        node runs once for every frame, so only its lock toggles change per frame; its other
        switches show the globe. To give a BOOLEAN output a value per frame, wire the node's
        context in after the Loop. With two Loops and no lock toggle pointing at either one, the
        node can't tell which it follows, so it shows no Frame bar; a Loop that is bypassed (or
        inside a bypassed subgraph) doesn't count.
      </p>
    </DocSection>

    <DocSection title="Rows or a grid">
      <p>
        The <b>Layout</b> switch in the edit bar draws the node as Rows (one row per toggle, the
        default) or as a Grid: each toggle in a tile, the tiles wrapping to the node's width, in
        both modes and every style. Each label has a grid button for its own group, so one group
        can be a grid while another stays rows. Under a grid's tiles, thin lines carry the dots:
        mute/bypass dots stack on the left with their toggle's name and BOOLEAN outputs on the
        right with theirs, each side packed on its own, so one line can hold two toggles. The arrow on the first line merges the group's lines into one that carries
        every dot and says how many go in and out (the names on hover), like the Context Injector's merged wires. Rows keep their dots on the row, and
        the edit view always shows rows so you can reorder them. A toggle that only bypasses canvas groups needs no dot: untick
        <b>Wire dot in front of the row</b> in its window and its line goes too.
      </p>
      <p>
        Subgraphs work both ways. The canvas group list has the groups of every graph in the
        workflow (<b>Detailer › Faces</b> is the Faces group inside the Detailer subgraph, <b>Main
        graph › Upscale</b> a group outside the subgraph the toggle sits in). A dot inside a
        subgraph can be wired from one of the subgraph's inputs: the toggle then drives whatever is
        wired into that input outside, on every copy of the subgraph. WP Node Group and WP Mode
        Relay follow wires through a subgraph's edge the same way.
      </p>
    </DocSection>

    <DocSection title="Merge the Boolean nodes you have">
      <p>
        Select Boolean nodes, right-click one and pick <b>Merge into WP Toggles</b>. Each becomes a
        toggle named after its title, keeps its value, and its wires move to the matching output. A node
        can merge when its only output is BOOLEAN, nothing is wired into it and it has one on/off value,
        so ComfyUI's Boolean and most pack toggles work. Ctrl+Z undoes the merge.
      </p>
    </DocSection>

    <DocSection title="Works with">
      <CrossLinks
        :links="[
          { id: 'wp-context-injector', label: 'WP Context Injector', icon: 'pi pi-sign-in', tone: 'node' },
          { id: 'wp-var-to-bool', label: 'WP Var → Bool', icon: 'pi pi-check-square', tone: 'node' },
          { id: 'wp-node-group', label: 'WP Node Group', icon: 'pi pi-sitemap', tone: 'node' },
          { id: 'wp-mode-relay', label: 'WP Mode Relay', icon: 'pi pi-arrow-right-arrow-left', tone: 'node' },
          { id: 'wp-model-info', label: 'WP Model Info', icon: 'pi pi-microchip', tone: 'node' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

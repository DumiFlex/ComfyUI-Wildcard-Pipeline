<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import Banner from "@/kit/Banner.vue";
import DocKeyList from "../../../components/docs/DocKeyList.vue";
import DocDetails from "../../../components/docs/DocDetails.vue";
import DocRef from "../../../components/docs/DocRef.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
</script>

<template>
  <DocPage
    group="AI assistant"
    title="Pack builder"
    icon="pi pi-box"
    tone="neutral"
    blurb="Describe a pack in your own words. The assistant plans it, builds every item, tests it on the engine and installs it as one bundle you can undo."
  >
    <DocSection title="What you get">
      <p>
        <b>Pack builder</b> in the sidebar (shown once the assistant is on) makes a complete pack
        from one description: wildcards, fixed values, rules, combines, constraints and a prompt
        template, filed into one bundle with a sub-bundle per section. A pack holds up to 60 items.
      </p>
    </DocSection>

    <DocSection title="The five steps">
      <ol>
        <li><b>Describe</b> what the pack makes and the rules between its parts ("elves never use
          guns, mages get robes"). Add up to 4 reference images if your model sees them, and refer
          to them by number ("the skirt in image 2").</li>
        <li><b>Settings.</b> <b>Next: pack settings</b> shows the options below. They're kept in
          this browser, so next time <b>Plan it</b> is the only click. Above them, <b>Recommended
          for this pack</b> lists the settings that fit your request, each with why (Flux reads
          natural phrases and ignores negatives; two image models want Per model family).
          <b>Use recommended</b> takes them; nothing changes until you press it.</li>
        <li><b>Plan.</b> The assistant lists every item it will build, grouped by section, and asks
          what it can't guess. Answer, edit items, or ask for changes until the plan looks right.</li>
        <li><b>Build &amp; check.</b> Each item is built, then the pack runs 200 seeds on the real
          engine. Items with problems are rebuilt, up to twice.</li>
        <li><b>Install</b> adds everything, tagged with the pack's name, and tells you how to wire it:
          the bundle in a WP Context, the template in a WP Prompt Assembler, an Injector row per
          input. <b>Undo</b> removes all of it.</li>
      </ol>
      <Banner tone="info" note>
        Building takes one request per item, so a local model needs a few minutes. When the server
        answers several requests side by side (Basalt, llama.cpp or LM Studio with parallel slots, a
        cloud model), items that don't depend on each other are written at the same time; see
        Requests at once under Settings › AI › Advanced. Use a builder model. If an item fails, you can retry it, rebuild it or leave it out.
      </Banner>
    </DocSection>

    <DocSection title="Pack settings">
      <DocKeyList
        :items="[
          { term: 'Planner', desc: 'Pack graph (the default): the model plans the picks and how they relate, and the code writes every rule and the template from that. Items one by one: the older planner, where the model writes each rule itself.' },
          { term: 'Plan drafts', desc: 'One (the default) drafts the plan once; on our tests it planned the cleanest packs, since the code checks and repairs the plan. When needed drafts once more only when the code sees a problem in the first, keeping the better one. Best of three drafts the first plan three times and keeps the one that fits your request best; about three times as long.' },
          { term: 'Thinking', desc: 'How much the model thinks before each plan, item and review of this pack. Off on local models (the default) answers without thinking on a local server and uses Settings › AI assistant › Thinking on Claude or OpenAI: on our tests a local 35B planned as cleanly with thinking off and about three times faster. Same as the chat uses Settings › AI assistant › Thinking everywhere; any other choice replaces it for the pack only. The list shows the levels your model takes. Off or Medium suits most local models: a high level can spend an answer\'s whole room thinking. Plans think even on Auto, with room set aside for it; a plan that spends its whole room thinking is asked again without. Claude plans with its thinking on and the answer held to the plan\'s shape.' },
          { term: 'Your library', desc: 'New, in its style (the default), Reuse what fits (your existing wildcards and fixed values, marked yours), or Everything new.' },
          { term: 'Negatives', desc: 'Standing + per option, Template only, or None.' },
          { term: 'Structure', desc: 'Sub-bundle per section, or One bundle.' },
          { term: 'Written as', desc: 'Tags, Natural phrases, or let the planner decide.' },
          { term: 'Rating', desc: 'Safe or NSFW, or let the planner decide.' },
          { term: 'Options per wildcard', desc: 'How many options each wildcard gets: 12 by default. Empty is Auto, which sizes each one.' },
          { term: 'Model', desc: 'Any model, or Per model family: quality and negative tags per model (Pony score tags, Illustrious / NoobAI tags), chosen from $model_variant set by WP Model Info.' },
          { term: 'Your canvas', desc: 'Standalone (the default): the pack sets everything it reads, so it works in any workflow; toggles, sliders and Injector rows on your open canvas are not counted. Use my canvas: the variables your open canvas sets at run time (WP Toggles, WP Slider, Injector rows, the Loop, Model Info) count as set, so the pack reads them instead of rolling its own, and it then needs those nodes wherever you use it.' },
        ]"
      />
      <p>
        These are preferences for any pack. What the pack is about (its subject, LoRAs, a story)
        comes from your description.
      </p>
    </DocSection>

    <DocSection title="Working on the plan">
      <ul>
        <li><b>Questions.</b> Answer by clicking, type your own under <b>Other</b>, or press
          <b>Decide for me</b> (<b>Decide the rest</b> for all open ones). Then <b>Send answers</b>.
          Your answers show under <b>You decided</b> and the model's guesses under <b>The assistant
          assumed</b>; click either to change it.</li>
        <li><b>What the pack must meet.</b> Under your request, the assistant lists what you asked
          for as a checklist: the subject, each part that varies, each rule ("elves never carry
          guns"), each share ("a hat 30% of the time") and the style. The planner must meet every
          line, each item reads them, and the test run checks them: a rule line needs a rule
          between the parts it names, a part line a slot or words in the sample prompts. One that
          isn't met shows as a problem that comes from the plan. Click a line to change it, × takes
          it out, <b>Add</b> adds one; the next <b>Update plan</b> sends the changed list.</li>
        <li><b>Edit an item.</b> Click it to change it by hand, ask the AI to change just that item,
          or remove it. <b>Add an item</b>, <b>Add a slot</b> or <b>Add a relation</b> adds your own.
          What you edit by hand is marked "yours" and kept through every update.</li>
        <li><b>List or Map.</b> <b>Map</b> draws the items as boxes and the rules between them as lines
          that say what each rule does, such as <em>elven never gun</em>. Click a box or a line to edit
          that item under the map. Items no rule touches are listed below as <b>On their own</b>.
          <b>One prompt in outline</b> shows the kinds one image could combine under those rules;
          <b>Another</b> picks again.</li>
        <li><b>Change the plan.</b> Type what to change and press <b>Update plan</b>. Each item then
          says whether it's new or what changed. <b>Plan 2 of 3</b> flips between versions, and
          nothing is overwritten.</li>
        <li><b>Runs as</b> under the title: <b>Single images</b>, <b>Story over a Loop</b> (a WP
          Context Loop plays a story beat per frame from <code>$iteration</code>, with the character
          and outfit held) or <b>Sweep sheet</b> (2 or 3 short wildcards as Loop sweep axes). The
          planner reads it from your description, and you can change it.</li>
        <li><b>Inputs.</b> A subject you give it ("my OC") or a LoRA you name becomes an input you
          wire from a WP Context Injector. A character LoRA gets a rule that swaps it in for the
          rolled character when set.</li>
        <li><b>How it fits together</b> under the title is the planner's own account of which pick
          decides which, and why each rule is there.</li>
        <li><b>Web search.</b> If it's set up, the planner may ask to search first (a franchise's
          characters, an era's clothing). <b>Search the web</b> shows what was found;
          then <b>Use what fits</b> or <b>Use N ticked</b> updates the plan with it, and <b>None of
          these</b> keeps the plan as it is. <b>Skip the
          search</b> doesn't search.</li>
      </ul>
    </DocSection>

    <DocSection title="Plan review and fixes">
      <p>
        The plan is checked as you edit it: a variable nothing sets, a rule on a tag that doesn't
        exist, two constraints that loop, a story without beats, a LoRA input nothing reads. Each
        finding has <b>Apply</b> (when there's a ready fix) and <b>Dismiss</b>. Tick findings and
        press <b>Fix with AI</b>, or <b>Fix all with AI</b>. <b>Review with AI</b> asks the model
        for a second opinion on the design; what it finds are suggestions, never problems that
        hold the plan back.
      </p>
      <p>
        Before you see a plan, the code checks it the same way, plus your checklist and any rule
        that names a part the plan doesn't have. What fails goes back to the planner as edits to
        make, up to two rounds, and the plan you get says "Fixed what the plan check found" under
        How this plan was made. A round that changes nothing ends it. When the code itself changes a
        plan (a rule it adds, a slot it folds or drops), the planner is told on the next round, so it
        doesn't undo it. A rebuilt item keeps every option the problem doesn't touch, word for word.
      </p>
      <p>
        After the build, every problem says who can fix it. A problem with the item's own options
        (two items saying the same words, a missing tag) has <b>Fix with AI</b>, which rebuilds the
        item with the problem as a note. A problem that comes from the plan (a rule that leaves an
        item with nothing, a pick the prompt never reads, an item the code wrote from the plan) has
        <b>Fix in the plan</b>: it goes back to the planner with the problem, which answers with
        edits to the plan as it is (take out or change a slot, add or remove a rule, change the
        template) instead of writing a new plan, so the rest stays as it was; you build again from
        there. A rebuild of the item couldn't fix those. A problem the
        builder itself made is marked <b>Builder's own</b> and has no fix button; it is in the AI
        debug log. Every problem also has <b>Explain</b> and <b>Dismiss</b>. The test run shows each
        variable's most common values, options that never came up, and a few sample prompts. A
        story pack plays every frame of its Loop. A problem marked <b>still</b> after a fix says why
        under it. <b>Fix all with AI</b> under the test run rebuilds every item with a problem of its
        own at once (wildcards first, then the rules on them) and tests again; <b>Fix in the plan</b>
        beside it sends every plan problem to the plan at once.
      </p>
      <p>
        The quick checks under the plan only look at names: an empty list means every rule names
        slots and values the plan has, not that the rules do what you meant. The test run is what
        checks them on real prompts.
      </p>
    </DocSection>

    <DocSection title="More ways to start">
      <ul>
        <li><b>Start from a prompt you like.</b> Paste a prompt and the planner splits it into
          parts, one wildcard each, to make more like it.</li>
        <li><b>Extend with AI</b> in a bundle's editor opens the Pack builder on that bundle:
          describe what to add ("a weather wildcard the outfits follow"). New items are installed
          where they belong, and Undo puts the bundle back. <b>Add to the bundle</b> waits until at
          least one new item (not just the template) has built.</li>
        <li><b>Make a version</b> in a bundle's editor rewords all of it for another model, season
          or style, as a copy. See <DocRef id="ai-library" />.</li>
        <li><b>Make sub-bundles</b> in a bundle's editor groups its children by a name you type, pick
          or let <b>Suggest with AI</b> choose. The AI only groups children that sit next to each
          other, so the run order stays the same.</li>
        <li><b>Open in Pack builder</b> on a chat card hands a pack the chat suggested to the Pack
          builder, with the settings the chat recommends. It doesn't plan yet, so you can add
          reference images and check the settings first.</li>
      </ul>
      <p>
        The planner first reads your library's style (tags or sentences, your tags, variables and
        standing negatives) so the pack matches what you have.
      </p>
    </DocSection>

    <DocSection title="Leaving the page while it works">
      <p>
        A plan, a build, a review or a fix keeps going when you open another page. Come back and
        the Pack builder is where you left it, on the same step with its working line and
        <b>Stop</b>, even while the first plan is still being asked from the Settings step.
      </p>
      <p>
        When a job ends with the page closed, a note in the corner says how it went ("Pack plan
        ready", "Pack built: 9 built, 1 to look at", or what went wrong), and <b>Open</b> brings you
        back. In a background tab a dot goes in front of the tab's title, and with <b>Notify when
        AI work finishes</b> on (<b>Settings › AI assistant › Chat</b>) the browser shows a
        notification too. A job you stopped says nothing.
      </p>
    </DocSection>

    <DocSection title="Good to know">
      <DocDetails title="How the pack graph planner works">
        <p>
          With <b>Pack graph</b>, the model writes a small graph instead of the items: a
          <b>slot</b> per choice the image makes (one wildcard each, with how many options, whether
          it prints or only feeds rules, "pick 2", hold, a share of "none"), each slot's
          <b>axes</b> (the ways its options differ, like Season: winter, summer), the
          <b>relations</b> between slots (never gets, only gets, favours, rarely gets, agrees with
          on an axis, accepts, sets a variable, adds to a variable, draws from) and the <b>template
          order</b>. The code then writes every constraint, derivation and the template from the
          graph, so a rule can only name a slot and value that exist.
        </p>
        <ul>
          <li>A relation naming something the graph doesn't have is dropped and listed as "Left out
            a rule"; the model is asked once to write it again. <b>Fix with AI</b> on the note asks
            for just that rule.</li>
          <li>Each relation names the words it's about ("sandals" for "no sandals in winter"), so the
            target wildcard gets options with those words and the test run checks the prompts for
            them.</li>
          <li>What the run and settings need is wired by the code, not asked of the model: the
            story beat derivation from <code>$iteration</code>, sweep axes, holds, and the per-model
            quality rule. <b>How this plan was made</b> on the plan lists what it did, grouped by
            what each change was for ("Matched to your request", "Image model"). Those rules can't be
            changed with AI; change the run or the setting instead.</li>
          <li>Settings land on the plan without an AI call: Options per wildcard caps every slot,
            Style and Rating replace the planner's, One bundle folds the sections. <b>Runs as</b>
            stays as you set it.</li>
          <li>The code asks its own questions when the graph has an open fork, marked "applied by
            the code": <b>Story or single</b> and <b>Sweep axes</b>. Their answers apply at once.</li>
          <li>Editing a slot by hand: each axis row has an <b>×</b> to remove it. Once you change a
            slot, a note at its top says so, and <b>Put back as planned</b> there puts the whole slot
            back as the model planned it. The picker beside an
            axis name says how the code reads it: <b>Accepts</b> rolls one value per pick (what an
            only, agree, accepts, derive or append rule needs), <b>Classify</b> lets an option be
            several values. <b>Auto</b> follows the rules; pick one to set it by hand. A Classify
            axis a rule reads one value from gets a warning, since an option with two values could
            fire both rows or none.</li>
          <li>Variables your canvas sets at run time (a WP Slider, Toggles, Context Injector, Loop or
            Model Info output) are never made into a wildcard or asked for as an input; the plan
            notes "Left out … sets it at run time".</li>
          <li>"Change with AI" on an item changes just that slot, value, rule or the template. An
            image added after the plan is read on its own. <b>Fix all with AI</b> sends each finding
            about one item as a change to that item.</li>
          <li>For a model that reads natural language (Flux, Krea 2, Z-Image, Qwen-Image, Wan, LTX,
            MiniMax H3) the planner writes the prompt as sentences with the picks in them, and each
            wildcard's options are written to fit their sentence. A pick the sentences forget is
            added. MiniMax H3 gets its three labelled fields, shot times and speech tags from the
            code. Name the model in your request, and open the template on the plan to change the
            sentences, the sounds or the music by hand.</li>
          <li>In a video pack something always happens. If the plan has no action and its sentences
            only say how things look, the code adds an <b>Action</b> slot ("Added Action" in the
            plan's notes). Take it out and it stays out.</li>
          <li>The template reads every printed slot, fixed value and derived variable. Defect tags
            written in its lead (ugly, bad anatomy) move to the negative, and "1girl, solo" is taken
            out when the request names no person.</li>
          <li>Things your request names that the plan says nowhere ("sandals", "parka") become a
            finding, sent back to the planner once; if there's still no place, a note to add by
            hand.</li>
          <li>What your request asks for is held to the plan. "A hat 30% of the time" leaves the hat
            out of 70% of runs, "the same hero in every image" holds the hero in a story, and the
            thing the pack is about ("Outfits and shoes: …") is shown in the prompt; the code sets
            these itself. A rule between two picks it names ("winter never gets pastel colours")
            with no relation between them is a finding for the planner, and a rule keyed on a
            shared list instead of what was drawn from it is a tip.</li>
          <li>An option tagged with two axis values (a mountain that is cold and temperate) rolls
            one of them each run, so two rules never empty the pool together. The test run names
            rules that left a slot empty in three runs out of ten or more.</li>
          <li>A rule writing a bare number ("1.5" for "long styles more common") is a weight on the
            tagged options, not text. A Quality slot becomes fixed values; a Negative slot becomes
            the template's negative. The per-model quality rule gets an "otherwise" with the pack's
            own quality words, so <code>$quality</code> is set even without WP Model Info, and only
            has rows for the model families the pack runs on.</li>
          <li>An "adds to" rule joins its words with a comma ("scarf, mittens"), never glued onto
            the last word.</li>
          <li>A slot nothing reads is shown in the prompt, and the template never prints loop or
            model variables (<code>$iteration</code>, <code>$model_family</code>); those only feed
            rules. Rating tags follow the pack's rating and style (no Pony <code>rating_*</code>
            tags on a pack that isn't just for Pony), and negatives drop words that are the pack's
            own options or repeat.</li>
          <li>A library wildcard is reused only when it fits what the slot is about, and the planner
            sees only library items that match the request unless you ask for the whole library.
            A couple pack asks who the two people are.</li>
          <li>"Drop the hoods" in Change with AI keeps hoods out of that slot's options, and a
            change can't add a rule against what it asked for ("more scarves" never adds a rule
            that keeps scarves out).</li>
        </ul>
      </DocDetails>
      <DocDetails title="How building and checking work">
        <ul>
          <li>Each item is built in its own request, wildcards first so rules can use their tags.
            Every item's id is reserved in the plan, so references point at items before they're
            built. On a graph plan only wildcards ask the model; everything else is written by the
            code.</li>
          <li>Each option must carry one of its slot's axis values. When a value a rule needs is
            missing, the model is asked only to add options with it.</li>
          <li>Before each test, words the prompt says twice are removed from the later item, but
            only when every test run reads the same without them.</li>
          <li>The test run checks every relation on real runs ("never gets" that still happened, a
            rule that never fired) and says how many held. It also reads the prompt text, so a rule that
            held on the picks but whose banned words still show up (through another item) is broken,
            with what the prompt showed. A constraint with no rules, or a rule that prints a second
            pick of a one-pick slot, is a problem too. An item with a problem (a rule that never
            applies, a variable nothing sets, a prompt showing what a rule keeps out, like snow in a
            desert) is rebuilt with the problem as a note, up to twice.</li>
          <li>An item or review cut off at the output limit is asked once more for a shorter
            answer. A plan or item that was all thinking (Thinking on a high level) is asked once
            more with thinking off.</li>
          <li>Plans think first, unless Thinking is Off: Claude writes the plan as a structured answer
            with its own thinking on (a model that can't is asked the old way), Ollama gets thinking
            on, and a local server gets room to think. Items and Draft with AI answers stay short and
            don't think on Auto.</li>
          <li>An item that takes longer than 4 minutes is stopped; <b>Skip this item</b> moves on. If
            the template fails twice, a plain one that reads every pick is written for you.</li>
          <li>Findings are known by what they're about, not their wording, so a dismissal holds. One
            the AI hands back unchanged twice is marked as something it couldn't change and isn't
            sent again unless you tick it. After Fix all, Review with AI adds at most two new
            findings.</li>
          <li>Images go with the first plan, and again only when you add or remove one, mention
            them, or tick <b>Show the images again</b>; each costs about 1,000 tokens a request.
            What the planner took from them is listed under <b>From your images</b>.</li>
          <li>A meter under the request shows how much context the last plan request took; every
            update sends the whole conversation again. A thinking model that spends its whole
            output reasoning is asked once more with thinking off, and the item and Draft with AI
            calls stay that way for that model; the next plan may think again.</li>
          <li>While a plan is made or updated, a panel under the working line lists each step as it
            happens ("Writing the plan", "Another draft to compare (2 of 3)", "Checking the
            plan") and shows the model's reasoning as it arrives. It follows the chat's <b>Show
            thinking</b> and <b>Type out replies</b> settings.</li>
          <li>Once it lands, <b>How this plan was made</b> on the plan keeps the steps with their
            times, each model call (what it was for, seconds, tokens, whether it ran out of room)
            with its reasoning folded, the drafts and their scores when it wrote more than one, and
            the code's changes. Each item still has a folded <b>Thinking</b>, so you can see whether
            the model misread the request.</li>
          <li>Pack builder suggestions use your tag list and LoRA files when their autocomplete is
            on; tags your list doesn't have get a note, never an error.</li>
        </ul>
      </DocDetails>
    </DocSection>

    <DocSection title="Works with">
      <CrossLinks
        :links="[
          { id: 'ai-assistant', label: 'AI assistant', icon: 'pi pi-microchip-ai', tone: 'neutral' },
          { id: 'pack-structure', label: 'Recommended pack structure', icon: 'pi pi-th-large', tone: 'neutral' },
          { id: 'bundles', label: 'Bundles', icon: 'pi pi-box', tone: 'bundle' },
          { id: 'wp-context-loop', label: 'WP Context Loop', icon: 'pi pi-replay', tone: 'node' },
        ]"
      />
      <p>For adult packs, read <DocRef id="adult-packs" /> first.</p>
    </DocSection>
  </DocPage>
</template>

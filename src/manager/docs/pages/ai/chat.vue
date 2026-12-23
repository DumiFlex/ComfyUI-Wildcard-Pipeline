<script setup lang="ts">
import Kbd from "@/kit/Kbd.vue";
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
    title="Chat"
    icon="pi pi-comments"
    tone="neutral"
    blurb="Ask about your library or the docs, or ask for a change. Every change comes back as a card you apply, dismiss or undo."
  >
    <DocSection title="Ask anything">
      <p>
        Press <b>AI</b> in the top bar to open the chat. Some things to try:
      </p>
      <ul>
        <li>"Which wildcards set $outfit?"</li>
        <li>"What's missing for a fantasy pack?"</li>
        <li>"Make my Weather wildcard gloomier."</li>
        <li>"Why does wool coat never come up?"</li>
        <li>"Where do I set the context size?"</li>
      </ul>
      <p>
        The assistant searches and reads your items and these docs by itself; the lines above each
        reply say what it looked at. It also sees the page you're on: in an editor it reads the item
        as it is now, unsaved changes included, so "this wildcard" means what you see.
      </p>
      <p>
        An empty chat starts with four subjects: <b>Write something new</b>, <b>Build a pack</b>,
        <b>Find out why</b> and <b>Tidy up</b>. Each offers a few ready requests; picking one puts
        it in the box, where you can change it before you send it. Below them are questions about
        the page you're on, chats to pick up again (those with changes still waiting come first,
        with <b>Review</b>), and the most serious thing Library health found, with <b>Ask</b>.
      </p>
    </DocSection>

    <DocSection title="Point at things with @">
      <p>
        Type <b>@</b> and a few letters to pick a wildcard, module or bundle, so "add more options
        to @Hairstyle" can't land on a look-alike. Type <b>$</b> for a variable. With tag and model
        completion on, a few letters also offer Danbooru tags, LoRAs and embeddings. This works in
        the chat box, every Draft with AI box and the Pack builder.
      </p>
      <p>
        A picked item shows as a chip in the box while you type, so you can see it will go as that
        exact item. A name you type yourself without picking it stays plain text and goes as words.
        Pick a wildcard and ask for a "reference" or a "nested" pick of it, and the assistant puts
        <code>@{Name}</code> in the new options; if it leaves that out, it is told and fixes it
        before it answers.
      </p>
    </DocSection>

    <DocSection title="Save requests you repeat">
      <p>
        Type <b>/</b> at the start of an empty box to pick a request you saved. It works in the chat,
        every Draft with AI box and the Pack builder. To save one, hover over a message you sent and
        click the bookmark, or type <b>/</b> and choose <b>Manage saved requests</b>, where you can
        also change and delete them.
      </p>
      <p>
        Put what changes each time in square brackets: "Rewrite the options of <code>[item]</code> in
        the style of <code>[style]</code>". When you pick it, the first blank is selected, so you
        type over it (or use <b>@</b>), and <b>Tab</b> goes to the next one.
      </p>
    </DocSection>

    <DocSection title="When it asks you first">
      <p>
        If a request could go several ways (a style, how many, which item), the assistant asks up to
        four short questions with answers to click. Pick one, type your own under <b>Other…</b>, or
        press <b>Decide for me</b>. With several questions, press <b>Send answers</b>. It remembers
        your answers for the rest of the chat.
      </p>
    </DocSection>

    <DocSection title="Cards: how changes reach your library">
      <p>
        The assistant only ever proposes. Every change is a card, and nothing happens until you
        press <b>Apply</b>.
      </p>
      <DocKeyList
        :items="[
          { term: 'Apply', desc: 'Makes the change. A change to the item open in your editor goes into the editor; keep it with Save there. Other changes save to the library.' },
          { term: 'Undo', desc: 'Puts back what the card replaced, or deletes what it created.' },
          { term: 'Dismiss', desc: 'Tells the assistant you said no.' },
          { term: 'Open in editor', desc: 'On a new item: fills the editor with it so you can change things before you save. On a change to a wildcard: opens its page with the change shown there.' },
          { term: 'Apply all', desc: 'On a card that needs others first (a constraint between two new wildcards): applies them in order.' },
          { term: 'Magnifier', desc: 'Opens the whole card in a larger window, with every option. Its ticks are the card\'s: untick options, items or new categories there, then Apply. In a plan card it opens the review window at that change.' },
          { term: 'Fold', desc: 'The arrow beside the magnifier folds a card to its title line and buttons. Applied and dismissed cards start folded; the arrow opens them again.' },
        ]"
      />
      <p>
        A card draws the change the way its editor shows the item. A wildcard change lists the
        options it touches: <b>+</b> for a new one, struck through for a removed one, and old → new
        for a changed text, share of the draw, tag, negative or fallback. The options it leaves
        alone fold into "N unchanged"; the magnifier lists them too. A change to an item's
        description, tags, category or rating shows each as old → new, with the category's own
        chip. Category, tag and bulk cards show the chips you see in the library. A derivation
        change shows its IF / ELIF / ELSE blocks with the changed branches marked (a dropped ELSE
        struck through, an added action with <b>+</b>), a constraint change marks the changed cells
        of its grid and its changed exceptions, and a bundle change lists its items in order with
        <b>+</b> added, struck through removed, <b>↕</b> moved (from its old place), on → off and
        use settings old → new. A fixed values change shows its Variable / Value / Negative table
        with the changed cells old → new, a template or combine change marks the words it adds and
        drops along with the variables it now reads or no longer reads, and a delete card lists
        what goes with its category chip and rating, how many items a dropped category or tag
        leaves, and that Undo makes them again. Parts a change leaves alone fold into "N unchanged".
      </p>
      <p>
        An answer with two or more changes shows them as one <b>plan card</b> with numbered steps,
        so the reply stays readable. Changes of one kind are one step ("Create 4 wildcards", "File
        22 items into 5 categories"); a lone change is a step under its own title. Each change is a
        row with a tick: <b>Show</b> opens it in place to see what it does. Inside it you can untick
        single options, items or new categories, and the row then says "2 of 4 ticked"; it also
        keeps its own <b>Apply</b>, <b>Dismiss</b> and <b>Undo</b>. A step's
        own tick ticks or unticks all its changes. <b>Apply all</b> (or <b>Apply N</b>) applies
        what is ticked in order, <b>Dismiss the other N</b> drops the rest, and <b>Undo all</b>
        takes them all back. A bulk or Categories card on its own has the same ticks.
      </p>
      <p>
        <b>Review</b> on a plan card opens its changes in a window, one at a time. The list on the
        left says what you decided about each; the right side shows the selected change, either
        <b>Changes only</b> or the <b>Whole item</b>. Below it, <b>What it does to a prompt</b> runs
        your items on one seed as they are now and with the change (plus the ones you accepted),
        and marks the words that differ. It picks a seed where the change shows, and
        <b>Another seed</b> finds the next one. It reads the prompt through the template that uses
        these items, saves nothing and doesn't ask the model.
      </p>
      <p>
        Accepting and skipping only mark a change. <b>Apply N accepted</b> applies the accepted ones
        in order and dismisses the skipped ones; anything you didn't decide on keeps waiting, and
        closing the window keeps your marks. Accepting a change also accepts what it needs. Keys:
        <b>J</b> / <b>K</b> move, <b>Space</b> accepts, <b>X</b> skips, <b>Enter</b> applies.
      </p>
      <p>
        While you have a wildcard open, a change to it also shows on its page. New options stand at
        the end of the option list, tinted, and you can edit them there first. A changed or removed
        option says so in its own row. The bar above the list names everything proposed, the
        description and tags included. The tick keeps a change, the cross skips it, and
        <b>Keep all</b> / <b>Skip all</b> answer the rest. Nothing is in the item until you keep it,
        and a kept change only writes the part it is about, so your own unsaved edits stay. Press
        <b>Save</b> to store what you kept. The card in the chat follows along.
      </p>
      <p>
        Every card is checked before you see it, and warns about things like a wildcard that mixes
        two subjects, repeated options, or a constraint that can leave a wildcard empty. A warning
        with <b>Fix it</b> (for example <b>Merge the repeats</b> or <b>Even out the weights</b>)
        fixes the card in place; <b>Fix all</b> runs every one. <b>Ask to fix</b> asks the assistant
        for a corrected card.
      </p>
    </DocSection>

    <DocSection title="What it can change">
      <ul>
        <li>Create wildcards (with tag groups, negatives, an empty option, a fallback and references),
          or change one: add, remove, rewrite, retag, re-weight and reorder options, set negatives,
          pick the fallback, rename its variable.</li>
        <li>Create or change fixed values, combines and prompt templates.</li>
        <li>Create derivations, and add, replace, move or remove rules, including AND / OR tests.</li>
        <li>Create constraints, or change their rules, their reach, or the wildcard on either side.</li>
        <li>Create bundles in the right running order with per-use settings, and group a pack into
          sub-bundles.</li>
        <li>Change descriptions, tags, categories and ratings, find duplicates, and tell you what
          reads a variable before you rename it.</li>
        <li>Tell you what changed in a module since an earlier save, and put that version back, or
          only its content or its details (<DocRef id="howto-earlier-versions" />).</li>
        <li>Make or rename categories and rename library tags everywhere. Each is a card with Undo.</li>
        <li>Hand a whole new pack to the <DocRef id="ai-pack-builder" /> with <b>Open in Pack
          builder</b>. It fills in the description and the settings the chat recommends, then waits
          for you to add images and press <b>Plan it</b>.</li>
      </ul>
      <p>
        It only changes items you named, have open, or that its last answer showed you. Asked for
        something new, it makes a new item instead of rewriting yours.
      </p>
      <p>
        Adding a tag to options keeps the tags they have. A card that takes a tag off every option
        while a constraint still has rules for it says so, since those rules would stop working.
        Asked to draft options in a wildcard's panel, it passes on how many you asked for.
      </p>
    </DocSection>

    <DocSection title="It can show you around and test its work">
      <ul>
        <li><b>Show you around.</b> It opens an editor, a docs page or a Settings section, and points
          at the part you asked about with an outline and a caption. <Kbd keys="Esc" size="sm" /> or a click closes it. On a
          list it can select rows for you.</li>
        <li><b>Use the page's AI tools.</b> It can open an item and ask its Describe or Draft with AI
          panel for you, open <b>Organize with AI</b> on the rows it means, or set up and run the
          Test Runner. You review the result there as usual.</li>
        <li><b>Run a stack on the engine.</b> Before it answers, it can run modules from your
          library and report what moves ("wool coat 40% → 0%"). Running changes nothing in your
          library. The run shows as a card with <b>Open in Test Runner</b>. It can pretend WP nodes
          are wired in front ("run this over 4 frames", "with $rain switched on").</li>
        <li><b>Run your saved tests again.</b> Ask "did my edit break anything?" and it runs the
          Test Runner scenarios you saved and compares each with its baseline on the same seeds. A
          card says which came out the same and what changed (seed 3: "red coat" → "blue coat").
          It can also run them with a change it proposed, before you apply it. Name a scenario or
          an item to run only those.</li>
      </ul>
    </DocSection>

    <DocSection title="Images">
      <p>
        With a model that sees images (Gemma 3, Qwen2.5-VL, Llama 3.2 Vision, Claude, GPT-4o and
        others), attach up to 4 images: the image button, paste, or drop them on the chat. Try
        <b>Make wildcards from this image</b>: the assistant describes the subject, clothing, pose,
        setting, lighting, style and camera, and proposes wildcards from them.
      </p>
      <p>
        Images are shrunk to at most 1568 pixels on the long side and saved again as JPEG, which
        drops camera details and location. The model sees the newest 8 images of a chat. If your
        server says the model can't see images, they aren't attached.
      </p>
    </DocSection>

    <DocSection title="Drop an image to read its prompt, or a list">
      <p>
        Many tools save the prompt inside the PNG (ComfyUI, A1111, Forge, SwarmUI, InvokeAI,
        NovelAI). Attach one and the chat shows that prompt above the box: <b>Make a pack from this
        prompt</b> opens the <DocRef id="ai-pack-builder" /> with it filled in, and <b>Split it into
        wildcards</b> asks in the chat. This also works with a model that can't see images. The file
        is read in your browser.
      </p>
      <p>
        In a ComfyUI image the prompt is found when it was typed into the text box that feeds the
        sampler. A prompt a node put together while it ran, as WP Prompt Assembler does, isn't
        stored in the image, only the workflow is.
      </p>
      <p>
        A <b>.txt</b> file is read as a list, one option per line; empty lines and lines that start
        with <code>#</code> are left out. For more than about 5,000 characters, or a folder of
        wildcard files, use <DocRef id="wildcard-import" />.
      </p>
    </DocSection>

    <DocSection title="Tell it about your library">
      <p>
        <b>Settings › AI assistant › About my library</b> holds a short note, up to 600 characters,
        that the assistant reads before every request: the chat, every Draft with AI box and the
        Pack builder. Use it for what it can't guess from one request:
      </p>
      <ul>
        <li>"My wildcards use booru tags, all lowercase."</li>
        <li>"Variables are snake_case, like $hair_colour."</li>
        <li>"I write for Illustrious. Never add artist names."</li>
      </ul>
      <p>
        Short, concrete lines work best, above all on small local models. The app's own rules come
        first, so a note can't turn off a safety check or a permission.
      </p>
      <p>
        <b>Suggest</b> asks the model for a first draft from your library summary (names, variables,
        tags, how you write options) and puts it in the box. Nothing is saved until you press
        <b>Save</b>, so edit it first; <b>Put back</b> returns to the saved note. A chat keeps the
        note it started with, so start a new chat to use a new one.
      </p>
      <p>
        You can also say it in the chat: "remember that I never use artist names". The assistant
        answers with a card that shows the line it would add. Apply puts it at the end of the note,
        Undo takes that line out again, and nothing is written without your click. When the note is
        full, the card rewrites it shorter and shows what changed. This is the only setting the
        assistant can propose a change to.
      </p>
    </DocSection>

    <DocSection title="Writing in another language">
      <p>
        Write in any language the model knows. The model always reads your own words, but some of
        the assistant's checks read English: whether a message is a question or a change, how many
        options it asks for, and whether the cards got the negatives, fallback or rules you asked
        for. So a message that isn't in English is first read into English by one short model
        call, and those checks read that. It takes a few seconds on a local model and happens only
        for messages that aren't in English. The chat, Draft with AI and the Pack builder all do
        this.
      </p>
      <p>
        <b>Settings › AI assistant › Chat › Language you write in</b> sets it: <b>Automatic</b>
        guesses per message, <b>English</b> never makes the call, and <b>Another language</b> makes
        it for every message (for a language the guess misses).
      </p>
    </DocSection>

    <DocSection title="Ask about a run, a warning or the docs">
      <p>
        On the canvas, <b>Ask</b> in <b>WP Debug</b>'s header hands the run you are looking at to the
        assistant: its warnings, what every variable ended up as and why each step came out so. A
        warning in its Warnings tab has its own <b>Ask</b>, and so does a row with a warning in a WP
        Context (right-click, <b>Ask about this warning</b>), before any run. The manager opens in a
        tab with the report above the message box; nothing is sent until you press Send. The
        assistant can fix library items with cards. It can't change the canvas, so for those it says
        what to click. The buttons show once an assistant model is set.
      </p>
      <p>
        With your workflow open in another tab, just ask about it: "why is $outfit empty?", "what
        does my workflow roll?", "what sets $hair?". The assistant reads the graph as it is on the
        canvas, saved or not, and answers with the node and the row: which nodes set and read a
        variable in run order, what the canvas flags, and what a few test runs of your WP nodes came
        out as. With several canvas tabs open it reads the one you used last, and it knows which
        nodes you have selected. It only reads: to change the canvas, it tells you what to click.
      </p>
      <p>
        A <b>Read your open workflow</b> line above the answer lists the nodes it read. Only WP
        nodes are read in full. The nodes wired to them go along as a name and their sockets,
        without anything typed in them, and the rest of the graph, notes included, stays on the
        canvas. With an online model it asks first: <b>Allow once</b>, or for the whole chat.
      </p>
      <p>
        In <b>Library health</b>, <b>Fix</b> on a row and <b>Fix all with AI</b> on a group send the
        finding to the chat, which proposes each fix as a card. You can also just ask "what is wrong
        in my library?": it runs the same checks.
      </p>
      <p>
        After a run in the <b>Test Runner</b>, the bar above the results offers <b>Explain this
        run</b>, <b>Fix the warnings</b> and <b>Why do I never get…</b>. The assistant runs the
        scenario again itself to check its answer and offers fixes as cards.
      </p>
      <p>
        It answers questions about Wildcard Pipeline from these docs. The pages it used show as chips,
        in its words or in a <b>From the docs</b> line under them, and a click opens the page at the
        section it read. It doesn't guess: if the docs don't cover something, it says so. On any docs page, <b>Ask about
        this page</b> (top right, it stays there as you scroll) puts a question naming the page in
        the chat box, so it still asks about that page if you move on before sending. In the help
        window over the canvas (the <b>?</b> on a selected node) it opens the manager in a new tab
        on the same page, with the chat open and the question in its box.
      </p>
      <p>
        Select text anywhere in the manager and a small bar appears: <b>Explain</b> sends it to the
        chat, <b>Ask</b> quotes it in the message box. <Kbd keys="Mod+Shift+X" size="sm" /> explains the
        selection directly. Turn the bar off with <b>Settings › AI assistant › Show Explain on
        selected text</b>.
      </p>
    </DocSection>

    <DocSection title="Find packs, and write a community post">
      <ul>
        <li><b>Find a pack.</b> "Find me a cyberpunk outfit pack" searches the community site. The
          chat first shows the exact words it would send and waits for your Allow. The packs come
          back as cards, with a line on the ones you already have. Click one to open it in the
          <b>Community</b> tab and install it there.</li>
        <li><b>See what is in it.</b> "What does the first one hold?" or "what would updating
          @Outfit change?" reads the pack's public page. For a pack you have, the card lists what the
          newest version would change in your copy. Reading doesn't count as a download.</li>
        <li><b>Write a post.</b> "Write a community post for @Outfit" reads the item and drafts
          the name, description, tags and, for a new version of your own post, what is new.
          <b>Open publish form</b> fills in the site's form with it. You check it and press Publish
          there; the assistant can't.</li>
      </ul>
      <p>
        NSFW packs only show when you ask for them. It never signs in, installs, publishes, stars,
        comments or deletes, and it treats what other people wrote in a post as text, not as
        instructions.
      </p>
    </DocSection>

    <DocSection title="Using the chat">
      <DocKeyList
        :items="[
          { term: 'Stop', desc: 'Ends the answer.' },
          { term: 'Try again', desc: 'The circular arrow under the last answer asks the same message again; the new answer replaces the old one. It waits until you undo changes you applied from that answer.' },
          { term: 'Stopped: the model was repeating itself', desc: 'A model, mostly a small local one, can get stuck writing the same passage over and over. The chat notices, stops it and asks once more. If it gets stuck again, you keep what it wrote before that, with Try again beside the notice.' },
          { term: 'Edit', desc: 'The pencil on your last message puts it back in the box to change and send again (Esc cancels).' },
          { term: 'Copy', desc: 'Copies an answer as Markdown.' },
          { term: 'Time', desc: 'At the right under an answer (clock), how long it took. Time spent waiting on you (a question, a web search to allow) is left out.' },
          { term: 'Thumbs up / down', desc: 'Rates an answer; the same thumb again takes it back. The rating is kept with the chat on this computer only and is never sent anywhere.' },
          { term: 'Start a new chat from here', desc: 'The signpost under an answer starts a new chat that knows everything up to that answer, so you can try another direction. The old chat stays in Chats, and changes you applied stay applied.' },
          { term: 'Delete this turn', desc: 'The bin under an answer removes it and the message it answered, for you and for the model from the next message on. A summary written before keeps what it said. Not while an answer is being written.' },
          { term: 'Usage and time', desc: 'Under each answer: how long it took, the tokens it used and when it finished. Click the tokens for the usage card: how full the context was and what filled it (instructions, tools, library summary, messages), what the answer read (and how much came from the cache), wrote (and how much of that was thinking) and its model calls, and its time split into the model and the tools, with the time to the first token and the speed.' },
          { term: 'Full page', desc: 'The button beside the × gives the assistant the whole page: your chats on the left, the conversation in the middle and every change of this chat on the right. Untick what you don\'t want, Test first runs one prompt with and without the ticked changes, and Apply writes them in order; what is done moves below with Undo. Esc, or opening any page, puts the chat back at the side. Narrower windows leave out the chats, then the changes.' },
          { term: 'Chats', desc: 'Your saved chats, newest first, with search. Each says how many of its changes still wait for you, or how many you applied. Rename, pin or delete each. ComfyUI keeps the newest 100 plus every pinned one.' },
          { term: 'New chat', desc: 'Starts over with an empty box.' },
          { term: 'Model and thinking', desc: 'The chip under the message box, next to Send, shows the model and how hard it thinks (its mark is a tiny neural net that wires up more links from Min to Max). Click it for both: pick a model from the list (a search box shows past six), and a thinking level from the strip under it, which has only the levels this model takes (Auto, Off and On for an on/off model, up to Min to Max for a model with eight), with a line on what the chosen level means. Both are the same settings as Settings › AI assistant. When a model shows only On and Off but takes levels, Edit levels next to Thinking opens Settings › AI assistant › Thinking levels to set them by hand (OpenAI-style servers: llama.cpp, LM Studio, OpenRouter, custom).' },
          { term: 'Switching models', desc: 'A new model answers from the next message on. If the new model can\'t carry on, start a new chat. When the server says which models are in memory (Ollama, LM Studio, llama.cpp\'s router, a launcher with /v1/model-status), a loaded one has a green dot and \'loaded\'; a grey dot means the server loads it first, which takes a while. A launcher that says its backend is down counts as nothing loaded. When the server says nothing, no dot shows.' },
          { term: 'Width', desc: 'Drag the chat\'s left edge (or focus it and use the arrow keys). Double-click to reset.' },
          { term: 'Context ring', desc: 'Beside the model chip: how much of the model\'s memory the chat uses. Click it for what fills it. Past three quarters, older messages are summarised into a short note; once it fills up the card offers Summarise older messages now.' },
        ]"
      />
      <p>
        While it works, a line shows what the model is doing and for how long: "Reading your
        message", "Thinking", "Reading Hair Color", "Searching "red hair"", "Testing Outfit on
        100 seeds", "Writing the answer". The same line shows in the top bar on every page. Only
        when nothing new has happened for a while does it say something playful now and then
        ("Shuffling…"), never over a real action.
      </p>
      <p>
        Above the reply, the work is folded. Everything the model did between two things it said
        is one <b>group</b>, titled by what it did ("Read 2 items and searched once · 4 s"); open
        it to see each step, with each thinking block as one line you can open, and the item a
        read looked at as a chip that opens it. What the model says between groups stays in
        view. While it works, the group it is on names its newest step or its thinking so far.
        Once the answer is done, all of its work folds under one line, <b>Worked for 1 min
        12 s</b> and what it did in short; click it to open the groups. A retry the server made
        (asked again in JSON steps, asked for the rest of a cut-off reply) shows as its own
        muted line.
      </p>
      <p>
        <b>Settings › AI assistant › Chat › Work details</b> sets how much shows:
        <b>Compact</b> (one line per answer while it works), <b>Standard</b> (groups folded),
        <b>Detailed</b> (the group being worked on stays open) or <b>Verbose</b> (everything open,
        answers never fold). To leave kinds out altogether, turn off <b>Show thinking</b>,
        <b>Show working notes</b> or <b>Show what it did</b> there. <b>Type out replies</b> (on
        by default) shows the reply word by word as it is written, each word fading in, while
        cards and chips appear whole; the thinking fills in as the model thinks, in a box that
        opens by itself. Scroll up while it writes and the chat stays where you are; scroll back
        to the bottom to follow it again. Turn it off to get the reply whole when it is done; the
        group being worked on still shows the last line the model thought as its title. While
        llama.cpp reads a long prompt the line says how far it is ("Reading the prompt · 40%"). When nothing has come back for ten seconds the
        line says so: the model may be busy with another request (LM Studio answers one at a time
        unless its model allows more in parallel), still loading, or reading a long prompt. The
        server can't tell which.
      </p>
      <p>
        You can close the chat while it works: the answer keeps coming. When it lands with the chat
        closed, a note with <b>Open</b> shows in the corner (also when it asks you something or
        asks to search the web). While the tab is in the background, a dot goes in front of the
        tab's title until you come back, and with <b>Notify when AI work finishes</b> on (under
        <b>Settings › AI assistant › Chat</b>) the browser shows a notification; click it to come
        back to the chat. Your browser asks once when you turn it on, and only allows it on
        <code>localhost</code>, <code>127.0.0.1</code> or an https address.
      </p>
      <p>
        A thanks or a 👍 gets an emoji reaction straight away, without asking the model. A
        joke, good news or something you love gets one too, next to its answer. A bigger request
        (several items, a pack, a long brief) wears 👀 while it is worked on. If you
        delete an item the answer mentioned, its chip is struck through.
      </p>
      <p>
        <b>Hover a chip</b> to see what the item holds without leaving the chat: a wildcard's first
        options with their share, a rule, a combine's text or a bundle's items, with its
        description, category, tags and the bundles it is in. The card has <b>Open</b>, and
        <b>Copy reference</b> for a wildcard. Tabbing to a chip opens it too, and Escape closes it.
        A dashed chip is an item that isn't in your library yet: its card shows what applying the
        change card would make. A grey chip is a name several items share: its card lists them, so
        you can open the right one.
      </p>
      <Banner tone="info" note>
        Chat works best with a model that follows instructions well. A small model may need a
        second try or a more specific request; see <DocRef id="ai-troubleshooting" />.
      </Banner>
    </DocSection>

    <DocSection title="Good to know">
      <DocDetails>
        <p>
          <b>Replies.</b> Replies use Markdown: headings, lists, tables, quotes and code blocks with
          a copy button. Prompt syntax is coloured like in the editors: a variable in its own
          colour with <code>.0</code> / <code>.SHOES</code> in amber and <code>.neg</code> in red,
          and a variable the run sets (<code>$iteration</code>, <code>$model_family</code> and the
          other WP Model Info ones) underlined dotted, since rules can read it but nothing writes it.
          Every item it mentions is a chip you can click, also when the model wrote the name in
          backticks, and a list of three or more items shows as a compact item list. Lines
          starting "Tip:" or "Warning:" (or a GitHub-style <code>[!NOTE]</code> alert) stand out.
          Links to other sites show as text and are never opened. Code blocks over 20 lines are folded, and one
          that holds prompt text is headed "Prompt". The copy, rating and time row closes the
          answer, below its cards. Text you put in backticks shows as code in your own message
          too.
        </p>
        <p>
          <b>Finding the right item.</b> Before the model answers, the chat searches your library
          for what your message is about and hands it the clear matches, so "make the outfit
          wildcard warmer" starts from the right item. The search reads option texts, values and
          rules, not only names, and broad subjects widen ("characters" also finds hair and eye
          wildcards). It runs on a full-text index, so it stays quick with thousands of items. A
          how-to question also gets pointers to the matching docs sections.
        </p>
        <p>
          <b>Which items it may change.</b> Items you named ("add rain to my Weather", a chip), the
          one you have open, ones its last answer showed you as a chip, or ones it read in full for
          your request. When several share a name, the one you named or it already read is meant.
          Options a constraint points at are never removed this way. If you edit an item after
          asking, its card says it's out of date. A card made before the item changed is blocked,
          so it can't undo the newer change.
        </p>
        <p>
          <b>Cards.</b> A new item's card already carries its future id, so cards that point at it
          are linked from the start. Several changes to one item come as one <b>Change</b> card
          with one Apply and one Undo. Deletes, links and library-wide changes stay single cards. A
          card shows its first lines with "+N more"; the magnifier shows all of it. Grey notes only
          tell you something and have no button. A test run card shows three variables with their
          top three values each; "N more values" opens the rest of a variable, and its arrow folds
          the run to one line (how many variables, never-picked lists and warnings).
        </p>
        <p>
          <b>Keeping it honest.</b> The assistant tests module changes before it answers, so the
          reply says what the change does. An answer that claims something was made or tested
          with no call behind it, puts part of your request off until later, comes back empty or
          garbled, promises to read or change something without doing it, or names a setting or variable that nothing mentions is sent back once to fix
          it. A tool call written as text ("I call: read …") still runs, and the leftovers of a
          JSON step ("calls: []") never show in the reply. It doesn't ask "should I go
          ahead?", since the card is already the asking.
        </p>
        <p>
          <b>Reply against the cards.</b> The reply is also checked against what its cards really
          do, and a grey note says where they differ: a weight or factor no card sets, a bundle
          child it says moved when the card moves nothing, or "created successfully" before you
          pressed Apply. Notes about missing cards skip delete and tidy answers. Tool names in a
          reply are said in plain words.
        </p>
        <p>
          <b>Deleting.</b> A delete card only names what you asked to delete. If the item you
          named doesn't exist, the assistant says so instead of offering to delete something
          similar, and "delete the Weather category" never deletes a Weather wildcard. "Delete
          everything tagged wip" still covers items you didn't name one by one. With deleting off,
          the reply says where to turn it on.
        </p>
        <p>
          <b>Asking for less.</b> "Switch off" in a bundle switches the child off and never
          removes it, and "move Hair colour after Race" moves it. A rewritten derivation rule keeps
          its ELSE unless you ask to drop it. Removing a misspelt tag adds the tag it
          meant. A new item, or a rename, that takes the
          name of one you have gets a warning. A test right after a change card runs with the
          change, plus the items that set what the tested item reads. <b>Explain</b> on selected
          text only explains.
        </p>
        <p>
          <b>Limits.</b> One answer reads about 6 items with a small model, 8 with a medium one and
          12 with a large or cloud one before it must answer. A local model gets up to 20 minutes
          per answer, a cloud model 10. "Cut off" means the model hit its output limit; thinking
          models can spend it all before they answer.
        </p>
        <p>
          <b>Memory.</b> The chat keeps every search, read, test run and card, and is told what you
          did with each card and what changed in your library, so "use the second one" or "undo
          that" works. Each request starts with exactly what the last one sent, so the server can
          reuse what it already read: follow-ups are faster and, on a paid provider, cheaper. In a
          long chat, old tool results shrink and the oldest turns may be left out. The summary is
          written by your own model and kept with the chat. "~" next to the context ring means an
          estimate, and "about" means a cloud model's usual size.
        </p>
        <p>
          <b>Questions.</b> Number keys pick in the focused question, and some questions take
          several answers. It asks at most twice per message, then decides and says what it assumed.
        </p>
      </DocDetails>
    </DocSection>

    <DocSection title="Works with">
      <CrossLinks
        :links="[
          { id: 'ai-assistant', label: 'AI assistant', icon: 'pi pi-microchip-ai', tone: 'neutral' },
          { id: 'ai-library', label: 'Organize and import', icon: 'pi pi-folder', tone: 'neutral' },
          { id: 'ai-web', label: 'Web search', icon: 'pi pi-globe', tone: 'neutral' },
          { id: 'test-runner', label: 'Test Runner', icon: 'pi pi-bolt', tone: 'neutral' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

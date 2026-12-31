<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import DocImage from "../../../components/docs/DocImage.vue";
import Banner from "@/kit/Banner.vue";
import { MASCOT_GUIDE } from "../../../config/links";
</script>

<template>
  <DocPage
    group="Overview"
    title="Mascots"
    icon="pi pi-face-smile"
    tone="neutral"
    blurb="Small pixel characters that walk around the manager, react to what you do, and can be fed, dressed and played with."
  >
    <p>
      Mascots are off until you want them: press the smiling face in the top bar and pick who moves in first. It opens
      their panel at the side, and a second press closes it. <b>Show mascots</b> in the panel's <b>Settings</b>, or in
      <b>Settings › Mascots</b>, turns them off again. They
      belong to the manager, not to the AI assistant: they work the same when the assistant is off. They
      stay with you from page to page, and they change nothing in your library.
    </p>
    <DocImage
      src="images/docs/mascots.png"
      ratio="2 / 1"
      caption="Four of them on the Dashboard, standing on the cards."
    />

    <DocSection title="Who there is">
      <ul>
        <li><b>Rollo</b>, the Wildcard Pipeline chameleon. He hangs under the top bar when he feels like it.</li>
        <li><b>Salty</b>, a small boulder with a big hat and a staff.</li>
        <li><b>Bruno</b>, a capybara, and the little bird that lives on him.</li>
        <li><b>Gus</b>, a goose. He knows what he did, and he can fly away from it.</li>
        <li><b>Moby</b>, a small whale. Everything you lose is probably in him.</li>
        <li><b>Brick</b>, a small block of clay: our take on Claude.</li>
        <li><b>Nimbo</b>, a small cloud with a screen for a face: our take on ChatGPT. He charges and takes batteries instead of eating, and he and Brick start out as rivals.</li>
        <li><b>Nook</b>, a small house on two legs, and somebody is home: our take on OpenCode. What he needs comes out through the window and goes back in.</li>
        <li><b>Dunk</b>, a mallard with manners and the cousin of Gus. What Gus takes, Dunk brings back, with a bow.</li>
        <li><b>Mop</b>, a llama who can't see past his own wool: our take on Llama and Ollama.</li>
        <li><b>Lump</b>, a cat who has never walked a step. Three mice carry Lump around on a cushion.</li>
        <li><b>Noodle</b>, a fennec and mostly ears: our take on ComfyUI. Every now and then he hunts a wire.</li>
      </ul>
      <p>
        You begin with one of them: turning mascots on asks who moves in first. The others follow when the
        levels of those you have add up to 3, 7, 12 and 18, and then every 7 levels, and a mascot tells you when there is room. Each has
        its own switch under <b>Who is out, and how big</b>.
      </p>
      <p>
        Those on the same card play together: they chat, race, throw parties and snowballs, dress up as heroes,
        run from anything that rolls, and use, kick or steal each other's things.
        Some have habits of their own: Gus chases people, wakes them up and steals their fish, Bruno ends up
        under a tower, Salty lights a campfire, Moby sings everybody to sleep, Brick gets in the way, Nimbo rains on people and Nook lets them in. Whoever slides leaves ice
        behind, and somebody may slip on it. They hide and seek, start a band, sing a carol together in December, take a bath, tell stories by the
        fire, listen to music, visit Nook in his small house and sometimes steal each other's surprises. They remember it too: whoever shares makes friends,
        whoever honks makes rivals, and the panel says who gets along with whom.
      </p>
      <p>
        On New Year's Eve they celebrate with you: a minute before your clock strikes midnight they change into costume, the others
        walk in, and all of them count down to the fireworks.
      </p>
    </DocSection>

    <DocSection title="What they do">
      <ul>
        <li><b>You save something</b>: they celebrate, and one of them may get a snack out of it.</li>
        <li><b>Something fails</b>: they take it harder than you do.</li>
        <li><b>A test run or a library check is under way</b>: they work along.</li>
        <li><b>The assistant sums up a long chat</b>: they tidy up with it.</li>
        <li><b>The Pack Builder writes several items at once</b>: a little helper shows up for each.</li>
        <li><b>The assistant thinks, writes or uses a tool</b>: they do too. When it has a question for you, a bubble says so, and a click on it opens the chat.</li>
        <li><b>You type</b>: they hold still until you pause.</li>
        <li><b>Nothing happens for a while</b>: they fall asleep.</li>
      </ul>
      <p>
        In between they stroll, jump from card to card, bring you things and now and then do something you haven't seen before.
        Click a thing they brought to use it.
      </p>
    </DocSection>

    <DocSection title="Feed, play and dress">
      <p>
        Click a mascot to say hello, drag it to put it somewhere else, throw it, shake it, or drop it on somebody's head. The <b>⋯</b> beside it
        (or a right-click, or the smiling face in the top bar) opens its panel, with the mascot on a stage, the others beside it to switch to, and its name (click it to rename), level and your coins.
        <b>Settings › Mascots</b> has the same at the top of the page:
      </p>
      <DocImage
        src="images/docs/mascots-panel.png"
        ratio="1720 / 1040"
        caption="Moby tries on a hat before buying it."
      />
      <ul>
        <li><b>Care</b>: its snacks (click one to feed it), a ball to throw, a trick, and moves of its own (Rollo fishes, Gus flies a round, Salty shakes the ground). With two or more out, <b>All together</b> lists what they can do together: games such as a race or football, cosy evenings such as a campfire or a party, and pranks. The others come over from wherever they are. <b>Surprise me</b> picks one for you.</li>
        <li><b>Finds</b>: the secrets you have caught it at, with a hint for the others, its medals (most start in bronze and go on to silver and gold), and the easter eggs hidden on the pages of the manager (<b>Pages</b>). Play a found secret to see it again, or switch it off so it only happens when you play it: handy for the ones that fill the screen. A page easter egg is played by whoever is free, and one you find is found for all of them.</li>
        <li><b>Outfits</b>: something for the head, something round the neck, costumes and colours, one kind at a time; some have more, such as Salty's staffs. Hats and scarves go together; a costume is worn alone. The dot says how rare a thing is, and one with a price isn't yours yet: click it and the mascot on the stage tries it on, then <b>Buy</b> it or <b>Take off</b>.</li>
        <li><b>Settings</b>: the same six tabs as in <b>Settings › Mascots</b>, without leaving the page.</li>
      </ul>
      <p>
        A mascot gains levels from your saves, snacks, games and secrets. Levels make room for the next mascot
        and bring coins. Don't want to wait? <b>Open everything now</b> (Progress) in the
        settings opens it all, the other mascots included. A mascot that hasn't
        eaten for a while only daydreams about food. Nothing is ever lost.
      </p>
    </DocSection>

    <DocSection title="Coins, rarity and seasons">
      <p>
        Colours, outfits and a few snacks cost coins. All mascots share one purse, counted at the top right of the stage.
        You get a coin for the first visit of a day, one for every level and three for every fifth; now and then
        a mascot digs one up. What you buy belongs to the mascot you bought it for.
      </p>
      <ul>
        <li><b>Common</b> costs 1 coin, <b>uncommon</b> 2, <b>rare</b> 3, <b>epic</b> 5 and <b>legendary</b> 8. Whole costumes are epic or legendary.</li>
        <li><b>Clothes for the season</b> (New Year, Valentine's Day, spring, Easter, summer, autumn, Halloween, winter and Christmas) are a present: be there once while it lasts and they are yours for good. With coins you can have them earlier.</li>
        <li><b>Let the next one in early</b> (Settings › Mascots) brings another mascot for 5 coins before there is room.</li>
      </ul>
    </DocSection>

    <DocSection title="Add your own">
      <p>
        <b>Settings › Mascots › Your own mascots</b> takes a mascot that somebody else made, or yours. Drop its file there or
        choose it with <b>Browse</b>:
      </p>
      <ul>
        <li>a <b>.mascot</b> file, which holds the pictures and a list of what the mascot can do,</li>
        <li>a <b>Codex pet</b>: its <code>pet.json</code> and its sheet, both together,</li>
        <li>a sheet from <b>Aseprite</b> with the JSON it exports, both together. Tags such as <code>idle</code> and <code>walk</code> name the animations.</li>
      </ul>
      <p>
        You see it on a stage first and can try its animations. Nothing is kept until you press <b>Let … move in</b>.
        When something in the file is wrong, the page says what and where. Then it has levels, snacks and a panel like the others,
        needs no room of its own, and plays along with them.
      </p>
      <DocImage
        src="images/docs/mascots-own.png"
        ratio="1720 / 860"
        caption="Morel, the example from the guide, before it moves in."
      />
      <ul>
        <li><b>Replace</b>: drop a newer file of the same mascot. It keeps its level, snacks and secrets.</li>
        <li><b>Save as file</b> gives the <code>.mascot</code> back, to share it or to keep it safe.</li>
        <li><b>Remove</b> takes the file away. Its level waits in case it comes back.</li>
      </ul>
      <p>
        <a :href="MASCOT_GUIDE" target="_blank" rel="noopener">How to make one</a> has an example to start from; it takes a picture with
        a few animations, and no programming. Nothing in a file is ever run: the manager only reads its pictures and lists.
      </p>
      <Banner tone="info" note>
        The files are kept in <code>user/wildcard-pipeline/mascots</code> in your ComfyUI folder, up to 60 of them with 8 MB each, so
        every browser has them. The library's backups and <b>Export settings</b> don't include them: use <b>Save as file</b>.
      </Banner>
    </DocSection>

    <DocSection title="Where they go, and how much">
      <p>All of it is in <b>Settings › Mascots</b>, in six tabs. They are the same wherever the mascots live: <b>Mascots</b>, <b>Places</b>, <b>Behaviour</b>, <b>Sound</b>, <b>Progress</b> and <b>App</b>.</p>
      <ul>
        <li><b>Places › Where they may go</b>: on the page's cards, tables and panels, along the bottom of the window, on the assistant's message box, on your messages to it (Gus flies there, others stay where you put them), and under the top bar for those who can hang.</li>
        <li><b>How much they wander</b>, from <b>Stay put</b> to <b>Everywhere</b>, and the <b>Home side</b> they rest on. <b>Everybody back home</b> undoes a spot you dragged them to.</li>
        <li><b>Behaviour › Things lying around</b> (0 for none, counted over all of them; they stay where you put them), and after how long they are <b>Tidied up</b>.</li>
        <li><b>Secrets happen</b> and <b>Little helpers</b>: how often, and how many.</li>
        <li><b>How often something happens</b>: they keep calm while you work. With <b>Secrets happen</b> on Sometimes an easter egg plays by itself about every quarter of an hour, all mascots together, and something they do with each other about every ten minutes. Only the time you have the manager in front of you counts, and it goes on where it stopped. Saves cheer them up every few minutes at most.</li>
        <li><b>Keep me company while I type</b>: after a few seconds of typing they sit down and look at where you write.</li>
        <li><b>Shake the page</b> (off at first): when something heavy lands, whoever stands near is thrown in the air, the higher the closer. Switched on, the page jumps too.</li>
        <li><b>Progress › Start over</b>: one mascot, or all of them, back to level 1 with nothing on. The season's clothes stay free, but they don't put them on by themselves until next time. With all of them you choose your first one again.</li>
        <li><b>Sound</b>: small bleeps like an old handheld for everything they do, and a hello in its own voice when you pick a mascot, with a <b>Volume</b>. <b>Stereo or single</b>: they sound the same in both ears, or, with <b>Stereo</b>, from the side they are on. The loudspeaker at the top of a mascot's panel switches them off and on, with the volume beside it; all the way down is off. One at a time, and never while you type, in quiet mode or in a window behind another.</li>
        <li><b>Quiet mode</b>: sit still, only peek over the edge, or hide. <b>Quiet hours</b> make them peek between two times of day.</li>
        <li><b>Clicks go through them</b>, also the arrow beside the sun or moon at the top of a mascot's panel: they are only to look at, and never in the way.</li>
      </ul>
      <p>
        A mascot in front of a button turns see-through as soon as your pointer gets there, and the click
        reaches the button. With <b>Reduce motion</b> on (Settings › Appearance, or your system's setting)
        they stay in one place and change poses without moving.
      </p>
      <Banner tone="info" note>
        Settings, levels and finds are saved with your library on the ComfyUI side: every browser you open the
        manager in has them, clearing the browser's data loses nothing, and the library's backups include them.
        <b>Export settings</b> (Settings › Advanced) takes them to another computer. An exported item or a shared
        pack never carries them.
      </Banner>
    </DocSection>

    <DocSection title="Credits">
      <p>
        Salty is a fan-made mascot based on the mascot of <b>Basalt</b>, Moby on the <b>DeepSeek</b> whale,
        Brick on <b>Claude</b> and on Clawd, the mascot of Claude Code, Nimbo on <b>ChatGPT</b> and the companion in the Codex app, Nook on the logo of <b>OpenCode</b>,
        Mop on <b>Llama</b> and <b>Ollama</b>, and Noodle on <b>ComfyUI</b> and the fennec its users are fond of.
        Some of Gus's tricks are inspired by <b>Desktop Goose</b> and <b>Untitled Goose Game</b>, some of Moby's by
        Docker's whale. None of them is affiliated with those projects or companies. Many easter eggs and costumes are a nod to
        films, games and memes. The drawings and the player live in
        the open <b>DumiFlex/pixel-mascots</b> repository on GitHub, with a page to see every animation.
      </p>
    </DocSection>
  </DocPage>
</template>

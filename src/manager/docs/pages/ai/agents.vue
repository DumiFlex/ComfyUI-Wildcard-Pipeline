<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { api } from "../../../api/client";
import CodeBlock from "@/kit/CodeBlock.vue";
import Banner from "@/kit/Banner.vue";
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import DocKeyList from "../../../components/docs/DocKeyList.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";

// Filled in with this install's own Python (portable, venv, conda: whatever
// runs ComfyUI) and extension folder; the example paths show only when the
// server can't be asked.
const paths = ref({
  python: "C:/ComfyUI/python_embeded/python.exe",
  agent: "C:/ComfyUI/ComfyUI/custom_nodes/ComfyUI-Wildcard-Pipeline/wp_agent",
});
const own = ref(false);
onMounted(async () => {
  try {
    paths.value = await api.agent.setup();
    own.value = true;
  } catch {
    // keep the example paths
  }
});
const CONFIG = computed(
  () =>
    JSON.stringify(
      {
        mcpServers: {
          "wildcard-pipeline": { command: paths.value.python, args: [paths.value.agent, "mcp"] },
        },
      },
      null,
      2,
    ) + "\n",
);
const INSTALL = computed(() => `"${paths.value.python}" -m pip install "mcp>=2.3"\n`);
const SETUP_PROMPT = computed(
  () => `Set up the Wildcard Pipeline MCP server for yourself.
1. Install the mcp package into ComfyUI's Python: "${paths.value.python}" -m pip install "mcp>=2.3"
2. Add an MCP server named "wildcard-pipeline" to your own MCP config, with command "${paths.value.python}" and args ["${paths.value.agent}", "mcp"]. Keep any servers already there.
3. Install its skill into your skills folder: "${paths.value.python}" "${paths.value.agent}" skill --to <your skills folder>
4. Tell me what you changed and whether I need to restart you to load the server.
`,
);
const CLI = `python wp_agent check "My workflow.json"
python wp_agent run "My workflow.json" --runs 5 --counts
python wp_agent run "My workflow.json" --set Switches.rain=true
python wp_agent skill --to ~/.claude/skills
`;
</script>

<template>
  <DocPage
    group="AI assistant"
    title="AI agents (MCP)"
    icon="pi pi-server"
    tone="neutral"
    blurb="Let a coding agent (Claude Code, DeepSeek Harness, any MCP client) read, check, run and safely change your workflows and library, without ComfyUI running."
  >
    <DocSection title="What it's for">
      <p>
        Agents that edit a workflow file by hand break it in ways you only see when you load it: a
        cut context wire, a constraint above its source, two rows with one id, a bundle split in
        half. The extension ships an <b>MCP server</b> that gives an agent the same view of a
        workflow the canvas has, runs its WP nodes for real without a model or GPU, and makes
        every edit through operations that keep ids, bundles and the chain whole. It runs on its
        own: ComfyUI doesn't need to be open.
      </p>
      <p>
        This is separate from the <b>AI assistant</b> inside the manager. The assistant works on
        your library in the app; the MCP server is for agents you run yourself on your files.
      </p>
    </DocSection>

    <DocSection title="Set it up">
      <p>
        Install the <code>mcp</code> package into the Python ComfyUI uses (the portable build's
        <code>python_embeded</code>, or the venv or conda env you start ComfyUI from).
        <template v-if="own">The commands below already use this install's Python and folder.</template>
        <template v-else>Swap in your own paths below.</template>
      </p>
      <CodeBlock :code="INSTALL" title="Install" size="sm" />
      <p>
        Then add the server to your agent. Most clients take a JSON entry like this one: Python runs
        the <code>wp_agent</code> folder inside the extension, so it works from anywhere. If you move
        ComfyUI or switch it to another Python, copy it again from here.
      </p>
      <CodeBlock :code="CONFIG" title="MCP config" size="sm" />
      <p>
        It uses the same library as ComfyUI;
        add <code>"--library", "&lt;file&gt;"</code> to the args to use another one. Add
        <code>"--allow-write"</code> to let the agent save modules and bundles to the library; without
        it the library is read-only and the agent can only change workflow files. Add
        <code>"--root", "&lt;folder&gt;"</code> (more than once for more folders) to keep the
        workflow tools to those folders; without it they open any path they're given. With Node.js on
        the PATH the checks include everything the canvas flags; without it the structure checks
        still run.
      </p>
      <p>
        Or let the agent do it: paste this into Claude Code, DeepSeek Harness or another agent that
        can run commands, and it installs the package, adds the server to its own config and writes
        the skill.
      </p>
      <CodeBlock :code="SETUP_PROMPT" title="Prompt for your agent" size="sm" />
      <Banner tone="info" note>
        Give the agent the skill too: <code>python wp_agent skill --to &lt;skills folder&gt;</code>
        writes <code>wildcard-pipeline/SKILL.md</code> there (Claude Code reads
        <code>~/.claude/skills</code>). It tells the agent to use the tools instead of editing JSON, the
        order to work in, and the five rules that break workflows.
      </Banner>
    </DocSection>

    <DocSection title="The tools">
      <DocKeyList
        :items="[
          { term: 'wp_guide', desc: 'Short teaching cards (the context chain, why order matters, ids, bundles, frames, each module kind with a working example), any built-in docs page, and a search of the docs.' },
          { term: 'wp_library', desc: 'Search the library, read a module or bundle (or a module that lives only in a workflow), and see which modules write and read each $variable.' },
          { term: 'wp_workflow_inspect', desc: 'The chain in run order: each WP node, what feeds it, and every row of a Context with its bundle and the variables it writes and reads, and the rows of WP Toggles, Slider, Seeds and Injector. It can also show one row whole, or every place a text stands in. Long answers are cut and say how to ask for less, here and in the other tools.' },
          { term: 'wp_workflow_check', desc: 'Everything wrong with a workflow, with a fix for each: structure (ids, bundles, payloads the engine refuses, nodes that reach no Assembler, two $variables written with nothing between them, nodes whose two saved copies don\'t match, icons that don\'t exist) and what the canvas would flag. For an edited copy it lists what is new, and counts what was fixed and what was already wrong.' },
          { term: 'wp_workflow_run', desc: 'Runs the workflow\'s WP nodes with no model, sampler or image: the prompt and negative each Assembler makes per frame, warnings, and any input it had to guess (a seed from another node, the checkpoint for Model Info), which the agent can set. It can flip switches and move sliders by name for one run, without a copy of the file, and over several runs it counts how often each variable took each value.' },
          { term: 'wp_order_explain', desc: 'For one row: where its reads are written and its writes are read, up and down the chain, and the rows it may move to.' },
          { term: 'wp_workflow_edit', desc: 'Changes a workflow through operations (add, move, remove or switch off a module or bundle, rename a binding, set the settings of one row, such as holding its pick across frames, change one switch, slider, icon or group, one cell of a constraint or one option of a wildcard without sending the rest back, set a widget, rename a node, add a WP node into the chain, wire two nodes, add the image half after the Assembler: checkpoint, encodes, sampler, decode and save, with WP Model Info reading the checkpoint). It makes every id, keeps bundles whole, re-checks, refuses an edit that adds a problem, and writes a copy named <name>.edited.json; later edits of that copy update it.' },
          { term: 'wp_test', desc: 'The Test Runner: runs library modules on many seeds and counts what each variable becomes, with stand-ins for a Loop, Toggles, Sliders, Seeds, Model Info, an Injector or plain values.' },
          { term: 'wp_library_write', desc: 'Saves modules and bundles to the library, checked by the engine, with ids the library makes. Only with --allow-write.' },
        ]"
      />
    </DocSection>

    <DocSection title="What the edits protect">
      <p>
        ComfyUI saves each node's values twice in the file, once in order and once by name, and
        opens the ones by name (versions before frontend 1.61.1 opened the ones in order). If a
        script or a hand edit changed only one of them, the file holds two versions of that node.
        <code>wp_workflow_check</code> reports it and says which rows are only in one of them, and no
        edit touches the node until the agent has chosen a version with <code>use_copy</code>. Before,
        an edit could bring back the old version and drop rows without a word.
      </p>
      <p>
        When an edit takes away the last <b>Only</b> of a constraint row, the answer says that the tags it
        kept out can roll again, and the skill has the agent run the same test before and after any change
        to the odds. Icon names are checked too: a name that doesn't exist would draw an empty gap, so it is
        refused with the closest real ones.
      </p>
    </DocSection>

    <DocSection title="From the command line">
      <p>
        The same runner and checks work without an agent, handy before you load a workflow someone
        sent you. Run them from the extension's folder, with the Python ComfyUI uses:
      </p>
      <CodeBlock :code="CLI" title="Commands" size="sm" />
    </DocSection>

    <DocSection title="Works with">
      <CrossLinks
        :links="[
          { id: 'test-runner', label: 'Test Runner', icon: 'pi pi-bolt', tone: 'neutral' },
          { id: 'ai-assistant', label: 'AI assistant', icon: 'pi pi-microchip-ai', tone: 'neutral' },
          { id: 'context-chaining', label: 'Context chaining', icon: 'pi pi-share-alt', tone: 'neutral' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

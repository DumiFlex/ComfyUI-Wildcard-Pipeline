<script setup lang="ts">
import CodeBlock from "@/kit/CodeBlock.vue";
import Banner from "@/kit/Banner.vue";
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import DocKeyList from "../../../components/docs/DocKeyList.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";

const INSTALL = 'pip install "mcp>=2.3"\n';
const CONFIG = `{
  "mcpServers": {
    "wildcard-pipeline": {
      "command": "C:/ComfyUI/python_embeded/python.exe",
      "args": ["C:/ComfyUI/ComfyUI/custom_nodes/ComfyUI-Wildcard-Pipeline/wp_agent", "mcp"]
    }
  }
}
`;
const CLI = `python wp_agent check "My workflow.json"
python wp_agent run "My workflow.json" --runs 5 --counts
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
        Install the <code>mcp</code> package into the Python ComfyUI uses (the portable build:
        <code>python_embeded\python.exe -m pip …</code>):
      </p>
      <CodeBlock :code="INSTALL" title="Install" size="sm" />
      <p>
        Then add the server to your agent. Most clients take a JSON entry like this one; use your
        own paths: Python runs the <code>wp_agent</code> folder inside the extension, so it works from
        anywhere, the portable build's Python included.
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
          { term: 'wp_workflow_inspect', desc: 'The chain in run order: each WP node, what feeds it, and every row of a Context with its bundle and the variables it writes and reads.' },
          { term: 'wp_workflow_check', desc: 'Everything wrong with a workflow, with a fix for each: structure (ids, bundles, payloads the engine refuses, nodes that reach no Assembler) and what the canvas would flag.' },
          { term: 'wp_workflow_run', desc: 'Runs the workflow\'s WP nodes with no model, sampler or image: the prompt and negative each Assembler makes per frame, warnings, and any input it had to guess (a seed from another node, the checkpoint for Model Info), which the agent can set.' },
          { term: 'wp_order_explain', desc: 'For one row: where its reads are written and its writes are read, up and down the chain, and the rows it may move to.' },
          { term: 'wp_workflow_edit', desc: 'Changes a workflow through operations (add, move, remove or switch off a module or bundle, rename a binding, set the settings of one row, such as holding its pick across frames, set a widget, add a WP node into the chain, wire two nodes, add the image half after the Assembler: checkpoint, encodes, sampler, decode and save, with WP Model Info reading the checkpoint). It makes every id, keeps bundles whole, re-checks, refuses an edit that adds a problem, and writes a copy named <name>.edited.json; later edits of that copy update it.' },
          { term: 'wp_test', desc: 'The Test Runner: runs library modules on many seeds and counts what each variable becomes, with stand-ins for a Loop, Toggles, Sliders, Seeds, Model Info, an Injector or plain values.' },
          { term: 'wp_library_write', desc: 'Saves modules and bundles to the library, checked by the engine, with ids the library makes. Only with --allow-write.' },
        ]"
      />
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

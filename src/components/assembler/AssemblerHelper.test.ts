import { describe, it, expect, vi } from "vitest";
import { mount } from "@vue/test-utils";
import AssemblerHelper from "./AssemblerHelper.vue";
import { varColorClass } from "../shared/var-color";
import { isJsonTemplate } from "../../extension/json-prompt";
import { JSON_STARTERS } from "./json-starters";

// ---------------------------------------------------------------------------
// New-layout tests — all tests use the array-based prop shape:
//   upstreamVars, templateVars, template, resolved
// ---------------------------------------------------------------------------

describe("AssemblerHelper.vue", () => {
  it("renders a chip for each upstream variable", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["style", "subject"],
        templateVars: [],
        template: "",
        resolved: "",
      },
    });
    expect(wrapper.find('[data-test="asm-chip-style"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="asm-chip-subject"]').exists()).toBe(true);
  });

  it("calls onInsert with $var when chip is clicked", async () => {
    let inserted = "";
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["style"],
        templateVars: [],
        template: "",
        resolved: "",
        onInsert: (s: string) => { inserted = s; },
      },
    });
    await wrapper.find('[data-test="asm-chip-style"]').trigger("click");
    expect(inserted).toBe("$style");
  });

  it("renders the empty-state ghost when no upstream vars + no template", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: [],
        templateVars: [],
        template: "",
        resolved: "",
      },
    });
    expect(wrapper.find('[data-test="asm-empty"]').exists()).toBe(true);
    expect(wrapper.text()).toContain("No upstream variables yet");
  });

  it("renders upstream count in section stat when there's a template but no vars", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: [],
        templateVars: [],
        template: "literal text",
        resolved: "literal text",
      },
    });
    expect(wrapper.text()).toContain("0 upstream");
  });

  it("shows resolved preview text when resolved string is provided", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["style", "subject"],
        templateVars: ["style", "subject"],
        template: "A $style portrait of $subject",
        resolved: "A cinematic portrait of fox",
      },
    });
    const preview = wrapper.find('[data-test="asm-preview"]');
    expect(preview.text()).toContain("cinematic");
    expect(preview.text()).toContain("fox");
  });

  it("shows missing chip for template var not in upstream", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["style"],
        templateVars: ["style", "missing"],
        template: "$style and $missing",
        resolved: "",
      },
    });
    const missingChip = wrapper.find('[data-test="asm-chip-missing"]');
    expect(missingChip.exists()).toBe(true);
    expect(missingChip.classes()).toContain("wp-asm-var--missing");
  });

  it("renders the preview seed in the section stat", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["style"],
        templateVars: [],
        template: "",
        resolved: "",
        previewSeed: 42,
      },
    });
    // previewSeed is accepted by the component (no TS error) — verify section stat
    expect(wrapper.text()).toContain("1 upstream");
  });

  it("section stat shows upstream count", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["style", "subject"],
        templateVars: [],
        template: "",
        resolved: "",
      },
    });
    expect(wrapper.text()).toMatch(/2\s*upstream/);
  });

  it("var chip gets the correct varColorClass", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["hair_style"],
        templateVars: ["hair_style"],
        template: "$hair_style portrait",
        resolved: "long flowing portrait",
      },
    });
    const chipClasses = wrapper.find('[data-test="asm-chip-hair_style"]').classes();
    expect(chipClasses).toContain(varColorClass("hair_style"));
  });
});

describe("AssemblerHelper resolvedMap (#12 — boundary-disambiguation fix)", () => {
  it("colors each var's resolved substring independently when one value contains the bounding literal", () => {
    // template: `$hair_style $mood`
    // hair_style = "short cropped"  (contains the bounding " ")
    // mood = "melancholic"
    // Pre-substituted "short cropped melancholic" can't be tokenised by parallel walk
    // because indexOf(" ", 0) lands inside hair_style. The resolvedMap path bypasses
    // that entirely.
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["hair_style", "mood"],
        templateVars: ["hair_style", "mood"],
        template: "$hair_style $mood",
        resolvedMap: { hair_style: "short cropped", mood: "melancholic" },
      },
    });
    const preview = wrapper.find('[data-test="asm-preview"]');
    const varSpans = preview.findAll("span.res");
    expect(varSpans.length).toBe(2);
    expect(varSpans[0].text()).toBe("short cropped");
    expect(varSpans[1].text()).toBe("melancholic");
    expect(varSpans[0].classes()).toContain(varColorClass("hair_style"));
    expect(varSpans[1].classes()).toContain(varColorClass("mood"));
  });

  it("prints $$ as one $, like the engine (a literal dollar)", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["role"],
        templateVars: ["role"],
        template: "A $role on a $$5 coin, $$role",
        resolvedMap: { role: "ranger" },
      },
    });
    const preview = wrapper.find('[data-test="asm-preview"]');
    expect(preview.text()).toBe("A ranger on a $5 coin, $role");
    expect(preview.findAll("span.res").length).toBe(1);
  });

  it("shows $name.prev as written until a replayed preview knows it", () => {
    const props = {
      upstreamVars: ["count"],
      templateVars: ["count"],
      template: "frame $count after $count.prev {= $count.prev + 10 }",
      resolvedMap: { count: "3" },
    };
    const raw = mount(AssemblerHelper, { props });
    expect(raw.find('[data-test="asm-preview-prev"]').text()).toBe("$count.prev");
    const known = mount(AssemblerHelper, { props: { ...props, prevMap: { count: "2" } } });
    expect(known.find('[data-test="asm-preview-prev"]').exists()).toBe(false);
    expect(known.find('[data-test="asm-preview"]').text()).toBe("frame 3 after 2 12");
    // Frame 1 of a replayed preview: no previous frame, so empty (and the
    // math block on an empty operand prints nothing, as in the engine).
    const first = mount(AssemblerHelper, { props: { ...props, prevMap: {} } });
    expect(first.find('[data-test="asm-preview"]').text()).toBe("frame 3 after");
  });

  it("renders unresolved vars as `$name` when not in the map", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["a"],
        templateVars: ["a", "b"],
        template: "$a and $b",
        resolvedMap: { a: "alpha" },
      },
    });
    const preview = wrapper.find('[data-test="asm-preview"]');
    const varSpans = preview.findAll("span.res");
    expect(varSpans[0].text()).toBe("alpha");
    expect(varSpans[1].text()).toBe("$b");
  });

  it("section stat reports 'resolved' when resolvedMap has any entries", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["a"],
        templateVars: ["a"],
        template: "$a",
        resolvedMap: { a: "alpha" },
      },
    });
    expect(wrapper.text()).toContain("resolved");
  });
});

describe("AssemblerHelper resolvedMap (SP2a — list-valued vars + .K accessor)", () => {
  it("joins a bare $mood (ListVar) and indexes $mood.0 / $mood.1", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["mood"],
        templateVars: ["mood"],
        template: "$mood.0, $mood.1, $mood",
        resolvedMap: { mood: { items: ["sleepy", "serene", "dramatic"], sep: ", " } },
      },
    });
    const preview = wrapper.find('[data-test="asm-preview"]');
    const varSpans = preview.findAll("span.res");
    expect(varSpans.length).toBe(3);
    expect(varSpans[0].text()).toBe("sleepy");                    // $mood.0
    expect(varSpans[1].text()).toBe("serene");                    // $mood.1
    expect(varSpans[2].text()).toBe("sleepy, serene, dramatic");  // bare $mood → joined
    // No stranded `.0` / `.1` accessor leaked into the literal spans.
    expect(preview.text()).not.toContain(".0");
    expect(preview.text()).not.toContain(".1");
  });

  it("reads $name.bool from the toggle's switch, not from the words it writes", () => {
    const props = {
      upstreamVars: ["lantern", "rain"],
      templateVars: ["lantern", "rain"],
      template: "$lantern [$lantern.bool] [$rain.bool] [$fog.bool]",
      resolvedMap: { lantern: "with empty hands", rain: "true" },
    };
    const off = mount(AssemblerHelper, { props: { ...props, varBools: { lantern: false } } });
    // Off with an Off value: the words are there, the switch still reads false.
    expect(off.find('[data-test="asm-preview"]').text()).toBe("with empty hands [false] [true] []");
    const on = mount(AssemblerHelper, { props: { ...props, resolvedMap: { ...props.resolvedMap, lantern: "holding a lantern" }, varBools: { lantern: true } } });
    expect(on.find('[data-test="asm-preview"]').text()).toBe("holding a lantern [true] [true] []");
  });

  it("renders an out-of-range $mood.5 as empty, not a leaked accessor", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["mood"],
        templateVars: ["mood"],
        template: "[$mood.5]",
        resolvedMap: { mood: { items: ["a"], sep: ", " } },
      },
    });
    const preview = wrapper.find('[data-test="asm-preview"]');
    expect(preview.text()).toBe("[]");
  });

  it("keeps an unresolved $name.K accessor visible in the chip text", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: [],
        templateVars: ["ghost"],
        template: "$ghost.2",
        resolvedMap: {},
      },
    });
    const preview = wrapper.find('[data-test="asm-preview"]');
    expect(preview.text()).toContain("$ghost.2");
  });
});

describe("AssemblerHelper missing-chip click (#20 — autoremove regression)", () => {
  it("clicking a missing chip calls onRemoveVar with the var name", async () => {
    let removed = "";
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["style"],
        templateVars: ["style", "missing_var"],
        template: "$style $missing_var",
        resolved: "",
        onRemoveVar: (v: string) => { removed = v; },
      },
    });
    await wrapper.find('[data-test="asm-chip-missing_var"]').trigger("click");
    expect(removed).toBe("missing_var");
  });

  it("missing chip is not clickable when onRemoveVar is not wired", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["style"],
        templateVars: ["style", "missing_var"],
        template: "$style $missing_var",
        resolved: "",
      },
    });
    const chip = wrapper.find('[data-test="asm-chip-missing_var"]');
    expect(chip.classes()).not.toContain("wp-asm-var--clickable");
  });
});

describe("AssemblerHelper var-color rendering", () => {
  it("emits the same var-N class for the same binding across chip + preview", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["hair_style", "mood"],
        templateVars: ["hair_style"],
        template: "$hair_style portrait",
        resolved: "long flowing portrait",
      },
    });
    const chipClass = wrapper.find('[data-test="asm-chip-hair_style"]').classes();
    expect(chipClass).toContain(varColorClass("hair_style"));
  });

  it("missing chips render with the missing modifier + warn icon", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["hair_style"],
        templateVars: ["hair_style", "lighting"],
        template: "$hair_style $lighting",
        resolved: "",
      },
    });
    const missing = wrapper.find('[data-test="asm-chip-lighting"]');
    expect(missing.classes()).toContain("wp-asm-var--missing");
    expect(missing.find("i.pi.pi-exclamation-triangle").exists()).toBe(true);
  });

  it("section stat shows upstream count + missing count", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["hair_style", "mood"],
        templateVars: ["hair_style", "lighting", "lens"],
        template: "$hair_style $lighting $lens",
        resolved: "",
      },
    });
    expect(wrapper.text()).toMatch(/2\s*upstream/);
    expect(wrapper.text()).toMatch(/2\s*missing/);
  });

  it("clear-template button fires onClearTemplate when template is set", async () => {
    const onClearTemplate = vi.fn();
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["mood"],
        template: "$mood good",
        onClearTemplate,
      },
    });
    const btn = wrapper.find('[data-test="asm-clear-template-icon"]');
    expect(btn.exists()).toBe(true);
    await btn.trigger("click");
    expect(onClearTemplate).toHaveBeenCalledTimes(1);
  });

  it("clear-template button visible but disabled when template is empty", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["mood"],
        template: "",
        onClearTemplate: () => {},
      },
    });
    const btn = wrapper.find<HTMLButtonElement>('[data-test="asm-clear-template-icon"]');
    expect(btn.exists()).toBe(true);
    expect(btn.element.disabled).toBe(true);
  });

  it("clear-template button works when only the negative template has text", () => {
    const wrapper = mount(AssemblerHelper, {
      props: { upstreamVars: ["mood"], template: "", negativeTemplate: "blurry", onClearTemplate: () => {} },
    });
    const btn = wrapper.find<HTMLButtonElement>('[data-test="asm-clear-template-icon"]');
    expect(btn.element.disabled).toBe(false);
  });

  it("mark-unused button fires and is off when both boxes use every variable", async () => {
    const onMarkUnused = vi.fn();
    const wrapper = mount(AssemblerHelper, {
      props: { upstreamVars: ["mood", "hero"], template: "$mood", onMarkUnused },
    });
    const btn = wrapper.find<HTMLButtonElement>('[data-test="asm-mark-unused"]');
    expect(btn.element.disabled).toBe(false);
    await btn.trigger("click");
    expect(onMarkUnused).toHaveBeenCalledTimes(1);
    await wrapper.setProps({ negativeTemplate: "$negatives, $hero.neg" });
    expect(btn.element.disabled).toBe(true);
  });

  it("mark-unused button is absent without a handler", () => {
    const wrapper = mount(AssemblerHelper, { props: { upstreamVars: ["mood"], template: "" } });
    expect(wrapper.find('[data-test="asm-mark-unused"]').exists()).toBe(false);
  });

  it("preview area shows empty-state ghost when template is empty", () => {
    const wrapper = mount(AssemblerHelper, {
      props: { upstreamVars: ["mood"], template: "" },
    });
    expect(wrapper.find('[data-test="asm-preview-empty"]').exists()).toBe(true);
  });

  it("Ctrl+Click on upstream chip removes from template instead of inserting", async () => {
    const onRemoveVar = vi.fn();
    const onInsert = vi.fn();
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["mood"],
        templateVars: ["mood"],
        template: "$mood is fine",
        onRemoveVar,
        onInsert,
      },
    });
    await wrapper.find('[data-test="asm-chip-mood"]').trigger("click", { ctrlKey: true });
    expect(onRemoveVar).toHaveBeenCalledWith("mood");
    expect(onInsert).not.toHaveBeenCalled();
  });

  it("plain click on upstream chip still inserts (no ctrl)", async () => {
    const onRemoveVar = vi.fn();
    const onInsert = vi.fn();
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["mood"],
        template: "$mood",
        onRemoveVar,
        onInsert,
      },
    });
    await wrapper.find('[data-test="asm-chip-mood"]').trigger("click");
    expect(onInsert).toHaveBeenCalledWith("$mood");
    expect(onRemoveVar).not.toHaveBeenCalled();
  });

  it("renders kind icon inside chips when kindByVar provided", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["seed_phrase", "outfit", "scene"],
        template: "x",
        kindByVar: {
          seed_phrase: "wildcard",
          outfit: "combine",
          scene: "injector",
        },
      },
    });
    expect(wrapper.find('[data-test="asm-chip-seed_phrase"] .pi-sparkles').exists()).toBe(true);
    expect(wrapper.find('[data-test="asm-chip-outfit"] .pi-link').exists()).toBe(true);
    expect(wrapper.find('[data-test="asm-chip-scene"] .pi-bolt').exists()).toBe(true);
  });

  it("right-click on upstream chip opens ctxmenu with Copy / Insert / Remove", async () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: ["mood"],
        template: "$mood",
        onRemoveVar: () => {},
      },
      attachTo: document.body,
    });
    await wrapper.find('[data-test="asm-chip-mood"]').trigger("contextmenu", { clientX: 10, clientY: 10 });
    const labels = Array.from(document.querySelectorAll(".wp-ctxmenu__title")).map((n) => n.textContent);
    expect(labels).toContain("Copy $mood");
    expect(labels).toContain("Insert at caret");
    expect(labels).toContain("Remove from template");
    wrapper.unmount();
  });

  it("right-click on missing chip surfaces Remove but disables Insert", async () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        upstreamVars: [],
        templateVars: ["nope"],
        template: "$nope",
        onRemoveVar: () => {},
      },
      attachTo: document.body,
    });
    await wrapper.find('[data-test="asm-chip-nope"]').trigger("contextmenu", { clientX: 10, clientY: 10 });
    const items = Array.from(document.querySelectorAll<HTMLElement>(".wp-ctxmenu__item"));
    const insert = items.find((el) => el.querySelector(".wp-ctxmenu__title")?.textContent === "Insert at caret");
    expect(insert?.classList.contains("wp-ctxmenu__item--disabled")).toBe(true);
    const remove = items.find((el) => el.querySelector(".wp-ctxmenu__title")?.textContent === "Remove from template");
    expect(remove?.classList.contains("wp-ctxmenu__item--disabled")).toBe(false);
    wrapper.unmount();
  });

  // NOTE: the toolbar lives in the content branch, which only renders when
  // there's upstream vars OR a typed template (else the ghost shows). Tests
  // pass `upstreamVars` so the content + toolbar mount even with an empty
  // template.
  it("calls onLoadTemplate on Load click", async () => {
    const onLoadTemplate = vi.fn();
    const wrapper = mount(AssemblerHelper, {
      props: { upstreamVars: ["x"], template: "", onSaveTemplate: () => {}, onLoadTemplate },
    });
    await wrapper.find('[data-test="asm-load-template"]').trigger("click");
    expect(onLoadTemplate).toHaveBeenCalled();
  });

  it("calls onSaveTemplate on Save click", async () => {
    const onSaveTemplate = vi.fn();
    const wrapper = mount(AssemblerHelper, {
      props: { upstreamVars: ["x"], template: "$a", onSaveTemplate, onLoadTemplate: () => {} },
    });
    await wrapper.find('[data-test="asm-save-template"]').trigger("click");
    expect(onSaveTemplate).toHaveBeenCalled();
  });

  it("disables Save when the template is empty", () => {
    const wrapper = mount(AssemblerHelper, {
      props: { upstreamVars: ["x"], template: "", onSaveTemplate: () => {}, onLoadTemplate: () => {} },
    });
    expect(wrapper.find('[data-test="asm-save-template"]').attributes("disabled")).toBeDefined();
  });
});

describe("AssemblerHelper $var.AXIS preview (tag axes)", () => {
  const base = {
    upstreamVars: ["outfit", "shoes"],
    templateVars: ["outfit", "shoes"],
    resolvedMap: { outfit: "robe", shoes: "red stilettos" },
    varAxes: { outfit: { SHOES: "sandals" } },
  };
  const preview = (props: Record<string, unknown>) =>
    mount(AssemblerHelper, { props: { ...base, ...props } as never })
      .find('[data-test="asm-preview"]').text();

  it("reads the tag the preview run rolled, not the axis's first tag", () => {
    expect(preview({
      template: "$outfit.SHOES | $outfit",
      resolvedMap: { outfit: "summer dress", shoes: "red stilettos" },
      rolledAxes: { outfit: { SHOES: "heels" } },
    })).toBe("heels | summer dress");
  });

  it("renders empty when the picked option carries no tag on the axis", () => {
    // The reported preview: "sandals | robe" while the prompt said "| robe".
    expect(preview({ template: "$outfit.SHOES | $outfit", rolledAxes: { outfit: {} } }))
      .toBe("| robe");
  });

  it("guesses the first tag only until the preview run answers", () => {
    expect(preview({ template: "$outfit.SHOES" })).toBe("sandals");
  });

  it("keeps an undeclared axis raw so the gap stays visible", () => {
    expect(preview({ template: "$outfit.BELTS", rolledAxes: { outfit: {} } }))
      .toBe("$outfit.BELTS");
  });

  it("indexes a multi-pick positionally in either accessor order", () => {
    const rolledAxes = { outfit: [{}, { SHOES: "boots" }] };
    expect(preview({ template: "[$outfit.0.SHOES] [$outfit.1.SHOES] [$outfit.SHOES.1]", rolledAxes }))
      .toBe("[] [boots] [boots]");
    expect(preview({ template: "$outfit.SHOES", rolledAxes })).toBe("boots");
  });
});

describe("AssemblerHelper negative preview", () => {
  const base = {
    upstreamVars: ["hair", "mood"],
    resolvedMap: { hair: "red hair", mood: "happy" },
    negatives: {
      hair: [{ text: "blonde, lowres", pick: null }],
      mood: [{ text: "sad", pick: null }],
    },
  };

  it("builds the line from the variables the prompt uses, at $negatives", () => {
    const wrapper = mount(AssemblerHelper, {
      props: { ...base, template: "$hair", negativeTemplate: "lowres, not $mood, $negatives" },
    });
    const line = wrapper.find('[data-test="asm-neg-preview"]');
    // $mood is only in the NEGATIVE template: its value, never its negatives.
    expect(line.text()).toBe("lowres, not happy, blonde");
    expect(wrapper.find('[data-test="asm-neg-count"]').text()).toBe("1 from variables");
    expect(line.find(`.${varColorClass("hair")}`).text()).toBe("blonde");
  });

  it("$negatives alone is just the words; hidden when nothing to show", () => {
    const shown = mount(AssemblerHelper, {
      props: { ...base, template: "$hair, $mood", negativeTemplate: "$negatives" },
    });
    expect(shown.find('[data-test="asm-neg-preview"]').text()).toBe("blonde, lowres, sad");
    const hidden = mount(AssemblerHelper, {
      props: { ...base, template: "a portrait", negativeTemplate: "$negatives" },
    });
    expect(hidden.find('[data-test="asm-neg-preview"]').exists()).toBe(false);
  });

  it("an empty negative box is an empty negative, whatever the variables carry", () => {
    const w = mount(AssemblerHelper, {
      props: { ...base, template: "$hair, $mood", negativeTemplate: "" },
    });
    expect(w.find('[data-test="asm-neg-preview"]').exists()).toBe(false);
  });
});

describe("AssemblerHelper.vue with no Context", () => {
  it("calls a template with no $names plain text and says why the variables row is empty", () => {
    const w = mount(AssemblerHelper, {
      props: { upstreamVars: [], templateVars: [], template: "1girl blue hair", resolved: "1girl blue hair" },
    });
    expect(w.find('[data-test="asm-preview-status"]').text()).toBe("plain text");
    expect(w.find('[data-test="asm-vars-none"]').exists()).toBe(true);
  });

  it("counts unresolved $names when nothing sets them", () => {
    const w = mount(AssemblerHelper, {
      props: { upstreamVars: [], templateVars: ["hair"], template: "a $hair girl", resolved: "" },
    });
    expect(w.find('[data-test="asm-preview-status"]').text()).toBe("1 unresolved");
    expect(w.find('[data-test="asm-vars-none"]').exists()).toBe(false);
  });

  it("drops the placeholder once a variable comes in", () => {
    const w = mount(AssemblerHelper, {
      props: { upstreamVars: ["hair"], templateVars: [], template: "x", resolved: "x" },
    });
    expect(w.find('[data-test="asm-vars-none"]').exists()).toBe(false);
  });

  describe("loop frames", () => {
    const loopProps = (frame: number) => ({
      upstreamVars: frame === 3 ? ["role", "companion"] : ["role"],
      templateVars: ["role", "companion"],
      template: "$role with $companion",
      resolvedMap: (frame === 3 ? { role: "a knight", companion: "a fox" } : { role: "a knight" }) as Record<string, string>,
      loopFrames: { frame, count: 4, partial: { companion: [3] } },
    });

    it("shows a name set on other frames as 'on some frames', not missing", () => {
      const w = mount(AssemblerHelper, { props: loopProps(0) });
      expect(w.text()).not.toContain("missing");
      expect(w.find('[data-test="asm-some-frames"]').text()).toBe("1 on some frames");
      const chip = w.find('[data-test="asm-chip-companion"]');
      expect(chip.classes()).toContain("wp-asm-var--off-frame");
      expect(chip.classes()).not.toContain("wp-asm-var--missing");
      expect(w.find('[data-test="asm-frames-companion"]').text()).toBe("#4");
      expect(w.find('[data-test="asm-preview-status"]').text()).toBe("1 empty");
      expect(w.find('[data-test="asm-preview-off"]').text()).toBe("$companion");
    });

    it("on the frame that sets it, the chip is a normal chip with its frame tag", () => {
      const w = mount(AssemblerHelper, { props: loopProps(3) });
      const chip = w.find('[data-test="asm-chip-companion"]');
      expect(chip.classes()).not.toContain("wp-asm-var--off-frame");
      expect(w.find('[data-test="asm-frames-companion"]').text()).toBe("#4");
      expect(w.find('[data-test="asm-preview-status"]').text()).toBe("resolved");
      expect(w.find('[data-test="asm-preview"]').text()).toContain("a fox");
    });

    it("still warns about a name no frame sets", () => {
      const w = mount(AssemblerHelper, {
        props: { ...loopProps(0), templateVars: ["role", "companion", "nope"], template: "$role $companion $nope" },
      });
      expect(w.text()).toContain("1 missing");
      expect(w.find('[data-test="asm-preview-status"]').text()).toBe("1 unresolved");
    });

    it("steps frames through onPickFrame, within the loop", async () => {
      const picked: number[] = [];
      const w = mount(AssemblerHelper, { props: { ...loopProps(0), onPickFrame: (k: number) => picked.push(k) } });
      expect(w.find('[data-test="asm-frame-label"]').text()).toBe("1/4");
      expect(w.find('[data-test="asm-frame-prev"]').attributes("disabled")).toBeDefined();
      await w.find('[data-test="asm-frame-next"]').trigger("click");
      expect(picked).toEqual([1]);
    });

    it("has no stepper without a loop", () => {
      const w = mount(AssemblerHelper, {
        props: { upstreamVars: ["role"], templateVars: ["role"], template: "$role", resolvedMap: { role: "x" } },
      });
      expect(w.find('[data-test="asm-frame-step"]').exists()).toBe(false);
    });
  });
});

describe("Format: JSON", () => {
  const base = { upstreamVars: ["subject", "empty"], templateVars: ["subject", "empty"], resolved: "" };

  it("previews the filled JSON over several lines, quotes escaped and empty values left out", () => {
    const wrapper = mount(AssemblerHelper, {
      props: {
        ...base,
        json: true,
        template: '{"scene": "a $subject", "mood": "$empty"}',
        resolvedMap: { subject: 'fox "Rex"', empty: "" },
      },
    });
    const text = wrapper.find('[data-test="asm-preview"]').text();
    expect(JSON.parse(text)).toEqual({ scene: 'a fox "Rex"' });
    expect(text).toContain("\n");
    expect(wrapper.find('[data-test="asm-json-error"]').exists()).toBe(false);
  });

  it("says where a broken template goes wrong", () => {
    const wrapper = mount(AssemblerHelper, {
      props: { ...base, json: true, template: '{"a": 1\n"b": 2}', resolvedMap: {} },
    });
    const error = wrapper.find('[data-test="asm-json-error"]');
    expect(error.text()).toMatch(/^Line 1: /);
    expect(wrapper.find('[data-test="asm-preview"]').exists()).toBe(false);
  });

  it("flips the format and shows the layouts only on JSON", async () => {
    const onFormat = vi.fn();
    const wrapper = mount(AssemblerHelper, {
      props: { ...base, template: "a", resolvedMap: {}, onFormat, onStartJson: vi.fn() },
    });
    expect(wrapper.find('[data-test="asm-json-starters"]').exists()).toBe(false);
    await wrapper.find('[data-test="asm-format-json"]').trigger("click");
    expect(onFormat).toHaveBeenCalledWith(true);
    await wrapper.setProps({ json: true });
    expect(wrapper.find('[data-test="asm-json-starters"]').exists()).toBe(true);
  });

  it("every starting layout is a JSON template that keeps the prompt so far", () => {
    for (const s of JSON_STARTERS) {
      expect(isJsonTemplate(s.build(""))).toBe(true);
      expect(s.build('a "big" $x')).toContain('a \\"big\\" $x');
    }
  });
});

<script setup lang="ts">
import SearchInput from "@/kit/SearchInput.vue";
import ListRow from "@/kit/ListRow.vue";
import { computed, ref, watch } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import Icon, { ICON_SM } from "@/kit/Icon.vue";
import { useUiStore } from "../stores/uiStore";
import { useModuleStore } from "../stores/moduleStore";
import { useBundleStore } from "../stores/bundleStore";
import { useTemplateStore } from "../stores/templateStore";
import { useCategoryStore } from "../stores/categoryStore";
import { GITHUB_REPO } from "../config/links";
import { libraryTagCounts } from "../utils/library-tags";
import { useAiConfig } from "../composables/useAiConfig";
import { useHealthStore } from "../stores/healthStore";

interface NavItem {
  id: string;
  label: string;
  icon: string;
  to?: string;
  url?: string;
  /** In-app action instead of navigation — the item emits `action` and the
   *  layout decides what to open. Used by "Feedback & support", which opens a
   *  modal rather than leaving the app for a tracker. */
  action?: "feedback";
  /** Nested children — when present, the item renders as a
   *  collapsible parent (chevron + click toggles). Sakai-vue style. */
  children?: NavItem[];
  /** Shown only while the AI assistant is on and has a model. */
  ai?: boolean;
}
interface NavSection {
  label: string;
  items: NavItem[];
}

const emit = defineEmits<{ action: [name: "feedback"] }>();

const ui = useUiStore();
const router = useRouter();
const route = useRoute();
const moduleStore = useModuleStore();
const bundleStore = useBundleStore();
const templateStore = useTemplateStore();
const categoryStore = useCategoryStore();
// Library health scans once on load and again after library edits, so the
// badge shows problems + warnings without the page being open.
const health = useHealthStore();
health.ensure();

const SECTIONS: NavSection[] = [
  {
    label: "Home",
    items: [
      { id: "dashboard", label: "Dashboard", icon: "pi-home",             to: "/dashboard" },
      { id: "all",       label: "All items", icon: "pi-objects-column",   to: "/all" },
    ],
  },
  {
    label: "Modules",
    items: [
      { id: "wildcards",   label: "Wildcards",    icon: "pi-sparkles",   to: "/wildcards"     },
      { id: "fixed",       label: "Fixed Values", icon: "pi-tag",        to: "/fixed-values"  },
      { id: "combines",    label: "Combines",     icon: "pi-link",  to: "/combines"      },
      { id: "derivations", label: "Derivations",  icon: "pi-arrow-right-arrow-left",       to: "/derivations"   },
      { id: "constraints", label: "Constraints",  icon: "pi-filter",    to: "/constraints"   },
      { id: "bundles",     label: "Bundles",      icon: "pi-box",        to: "/bundles"       },
    ],
  },
  {
    label: "Library",
    items: [
      { id: "templates",  label: "Templates",       icon: "pi-file-edit",                to: "/templates"      },
      { id: "categories", label: "Categories",      icon: "pi-bookmark",                 to: "/categories"     },
      // A single entry, not a list of tags: a library can hold hundreds.
      { id: "tags",       label: "Tags",            icon: "pi-hashtag",                  to: "/tags"           },
      { id: "health",     label: "Library health",  icon: "pi-heart",                    to: "/health"         },
      { id: "io",         label: "Import / Export", icon: "pi-arrow-right-arrow-left",   to: "/import-export"  },
      { id: "test",       label: "Test Runner",     icon: "pi-bolt",                     to: "/test"           },
      { id: "pack",       label: "Pack builder",    icon: "pi-microchip-ai",             to: "/pack-builder", ai: true },
    ],
  },
  {
    label: "Get Started",
    items: [
      { id: "community",     label: "Community",     icon: "pi-globe",         to: "/community" },
      { id: "documentation", label: "Documentation", icon: "pi-book",          to: "/docs" },
      // No separate Wiki entry: it covers the same ground as Documentation but
      // on GitHub, and View Source sits right below it — the wiki link lives
      // in the Documentation view's header instead.
      { id: "_source",       label: "View Source",   icon: "pi-github",         url: GITHUB_REPO },
      // Opens the FeedbackModal rather than jumping straight to a tracker:
      // "issue" alone under-sells it — most feedback is a feature request, and
      // the modal lets the user pick Discord (faster) vs GitHub (tracked).
      // Discord also has a dedicated topbar icon, see AppTopbar.
      { id: "_feedback",     label: "Feedback & support", icon: "pi-comments", action: "feedback" },
    ],
  },
];

/** Sidebar item id derived from current route name. Matches prototype mapping. */
const activeId = computed<string>(() => {
  const name = typeof route.name === "string" ? route.name : "";
  const path = route.path || "";

  // Editor route names start with the singular kind, e.g. `wildcards-edit`.
  // We treat any route name that starts with a kind prefix as that kind active.
  const KIND_BY_PREFIX: Array<[string, string]> = [
    ["wildcards", "wildcards"],
    ["fixed-values", "fixed"],
    ["combines", "combines"],
    ["derivations", "derivations"],
    ["constraints", "constraints"],
    ["bundles", "bundles"],
    ["templates", "templates"],
    ["categories", "categories"],
    ["tags", "tags"],
    ["health", "health"],
    ["import-export", "io"],
    ["test", "test"],
    ["pack-builder", "pack"],
    ["documentation", "documentation"],
    ["dashboard", "dashboard"],
    ["all", "all"],
  ];
  for (const [prefix, id] of KIND_BY_PREFIX) {
    if (name === prefix || name.startsWith(`${prefix}-`)) return id;
  }

  if (path.startsWith("/community")) return "community";
  return "";
});

/** Parents that the user has explicitly opened, OR that contain the
 *  currently-active child route. Tracked as a Set so multiple parents
 *  can be open at once. */
const expandedParents = ref<Set<string>>(new Set());

/** Walk a parent's children + check if any matches `activeId`. */
function hasActiveChild(parent: NavItem): boolean {
  if (!parent.children) return false;
  return parent.children.some((c) => c.id === activeId.value);
}

/** Auto-expand any parent whose child is active. Runs on route change
 *  via `activeId` (which is route-derived). User can still collapse
 *  manually — `toggleParent` mutates the same set. */
watch(activeId, () => {
  for (const section of SECTIONS) {
    for (const item of section.items) {
      if (item.children && hasActiveChild(item)) {
        expandedParents.value.add(item.id);
      }
    }
  }
}, { immediate: true });

function isParentExpanded(item: NavItem): boolean {
  return expandedParents.value.has(item.id);
}

function toggleParent(item: NavItem) {
  const next = new Set(expandedParents.value);
  if (next.has(item.id)) next.delete(item.id);
  else next.add(item.id);
  expandedParents.value = next;
}

function onItemClick(item: NavItem) {
  if (item.url) return; // anchor handles external nav
  if (item.action) {
    emit("action", item.action);
    return;
  }
  if (item.children?.length) {
    // Parent click: navigate to the parent route if it has one AND
    // also toggle the expand state so the child list reveals.
    if (item.to) router.push(item.to);
    toggleParent(item);
    return;
  }
  if (item.to) router.push(item.to);
}

// ── Task 9: Search-within ─────────────────────────────────────────────────
const searchQuery = ref("");

const { ready: aiReady } = useAiConfig();

const filteredSections = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return SECTIONS.map((s) => ({
    ...s,
    items: s.items.filter((i) => (!i.ai || aiReady.value) && (!q || i.label.toLowerCase().includes(q))),
  })).filter((s) => s.items.length > 0);
});

// ── Task 10: Per-kind count badges ────────────────────────────────────────
const countByKey = computed<Record<string, number>>(() => {
  const all = moduleStore.catalog;
  return {
    wildcards:   all.filter((m) => m.type === "wildcard").length,
    fixed:       all.filter((m) => m.type === "fixed_values").length,
    combines:    all.filter((m) => m.type === "combine").length,
    derivations: all.filter((m) => m.type === "derivation").length,
    constraints: all.filter((m) => m.type === "constraint").length,
    bundles:     bundleStore.catalog.length,
    templates:   templateStore.catalog.length,
    categories:  categoryStore.items.length,
    tags:        libraryTagCounts(moduleStore.catalog, bundleStore.catalog, templateStore.catalog).length,
  };
});

// Recents section moved to Dashboard. See Dashboard.vue tabs.
</script>

<template>
  <nav class="wp-sidebar" :data-collapsed="ui.sidebarCollapsed || undefined">
    <!-- Task 9: Search input — hidden in collapsed mode -->
    <SearchInput
      v-if="!ui.sidebarCollapsed"
      v-model="searchQuery"
      class="wp-sidebar__search"
      size="sm"
      placeholder="Filter nav…"
      aria-label="Filter sidebar nav"
      clear-label="Clear filter"
    />

    <template v-for="section in filteredSections" :key="section.label">
      <div v-if="!ui.sidebarCollapsed" class="wp-sidebar__section">
        {{ section.label }}
      </div>
      <div v-else class="wp-sidebar__spacer" aria-hidden="true" />

      <template v-for="item in section.items" :key="item.id">
        <!-- External link — renders as plain anchor, no nesting. -->
        <a
          v-if="item.url"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="wp-nav"
          :data-nav-id="item.id"
          :title="ui.sidebarCollapsed ? item.label : undefined"
          :style="ui.sidebarCollapsed ? { justifyContent: 'center' } : undefined"
        >
          <span class="wp-nav__icon"><Icon :name="item.icon" /></span>
          <span v-if="!ui.sidebarCollapsed" class="wp-nav__label">{{ item.label }}</span>
          <Icon v-if="!ui.sidebarCollapsed" name="pi-external-link" class="wp-nav__ext" :size="ICON_SM" />
        </a>

        <!-- Parent with children — chevron + click toggles. The
             parent route still navigates on click so users get the
             dashboard view AND see the submenu reveal. -->
        <template v-else-if="item.children?.length">
          <ListRow
            class="wp-nav wp-nav--parent"
            :data-collapsed="ui.sidebarCollapsed || undefined"
            :data-active="activeId === item.id || undefined"
            :data-nav-id="item.id"
            :data-expanded="isParentExpanded(item) || undefined"
            :title="ui.sidebarCollapsed ? item.label : undefined"
            :style="ui.sidebarCollapsed ? { justifyContent: 'center' } : undefined"
            :aria-expanded="isParentExpanded(item)"
            @click="onItemClick(item)"
          >
            <span class="wp-nav__icon"><Icon :name="item.icon" /></span>
            <span v-if="!ui.sidebarCollapsed" class="wp-nav__label">{{ item.label }}</span>
            <!-- Was 9px historically (very subordinate); promoted to ICON_SM (12)
                 so the caret reads at the same weight as wp-text-sm in the row.
                 If the caret needs to feel subordinate, lower opacity rather
                 than reverting size. -->
            <Icon
              v-if="!ui.sidebarCollapsed"
              name="pi-chevron-right"
              class="wp-nav__caret"
              :size="ICON_SM"
            />
          </ListRow>
          <!-- Children rendered only when sidebar is expanded AND
               the parent is open. Collapsed-sidebar mode hides the
               submenu entirely (icon-only sidebar has no room for
               an indented label column); users can still click the
               parent icon to jump to the dashboard. -->
          <div
            v-if="!ui.sidebarCollapsed && isParentExpanded(item)"
            class="wp-nav__children"
          >
            <RouterLink
              v-for="child in item.children" :key="child.id"
              :to="child.to ?? ''"
              class="wp-nav wp-nav--child"
              :data-active="activeId === child.id || undefined"
              :data-nav-id="child.id"
            >
              <span class="wp-nav__icon"><Icon :name="child.icon" /></span>
              <span class="wp-nav__label">{{ child.label }}</span>
            </RouterLink>
          </div>
        </template>

        <!-- Leaf item: a link to its page (middle-click opens a new tab). -->
        <RouterLink
          v-else-if="item.to"
          :to="item.to"
          class="wp-nav"
          :data-active="activeId === item.id || undefined"
          :data-nav-id="item.id"
          :title="ui.sidebarCollapsed ? item.label : undefined"
          :style="ui.sidebarCollapsed ? { justifyContent: 'center' } : undefined"
        >
          <span class="wp-nav__icon"><Icon :name="item.icon" /></span>
          <span v-if="!ui.sidebarCollapsed" class="wp-nav__label">{{ item.label }}</span>
          <!-- Task 10: Count badge — only for items tracked in countByKey -->
          <span
            v-if="!ui.sidebarCollapsed && countByKey[item.id] !== undefined"
            class="wp-nav__count"
          >{{ countByKey[item.id] }}</span>
          <span
            v-if="!ui.sidebarCollapsed && item.id === 'health' && health.badge > 0"
            class="wp-nav__count wp-nav__count--health"
            :data-tone="health.counts.problem > 0 ? 'danger' : 'warn'"
            :title="`${health.counts.problem} problems, ${health.counts.warning} warnings`"
            data-test="health-badge"
          >{{ health.badge }}</span>
        </RouterLink>
        <!-- An in-app action (Feedback & support): the same link row as its
             neighbours (an anchor with no href: it opens a modal, it goes
             nowhere), so it can never drift from them in size, type or
             centring. -->
        <a
          v-else
          role="button"
          tabindex="0"
          class="wp-nav"
          :data-nav-id="item.id"
          :title="ui.sidebarCollapsed ? item.label : undefined"
          :style="ui.sidebarCollapsed ? { justifyContent: 'center' } : undefined"
          @click="onItemClick(item)"
          @keydown.enter.prevent="onItemClick(item)"
          @keydown.space.prevent="onItemClick(item)"
        >
          <span class="wp-nav__icon"><Icon :name="item.icon" /></span>
          <span v-if="!ui.sidebarCollapsed" class="wp-nav__label">{{ item.label }}</span>
        </a>
      </template>
    </template>

  </nav>
</template>

<style scoped>
/* .wp-sidebar, .wp-sidebar__section, .wp-nav, .wp-nav__icon, .wp-nav__label,
   .wp-nav__ext are all defined globally in tokens.css. */

.wp-sidebar__spacer { height: 8px; }

/* Parent rows are built on the kit's ListRow; they match the link rows: same
 * line height (ListRow's 1.35 made them ~1px shorter), and collapsed, no
 * empty label column beside the icon to push it off centre. */
.wp-nav.wp-nav--parent {
  min-height: 0;
  line-height: inherit;
}
.wp-nav[data-collapsed] :deep(.wp-list-row__main) { display: none; }

/* Parent expand caret. Rotates 90deg when the submenu is open,
 * matching Sakai-vue / PrimeVue admin template convention. */
.wp-nav__caret {
  margin-left: auto;
  color: var(--wp-text-muted, var(--wp-text2));
  transition: transform 0.18s ease;
}
.wp-nav--parent[data-expanded] .wp-nav__caret {
  transform: rotate(90deg);
}

/* Child rows — indented one icon column past the parent so the
 * hierarchy reads at a glance. Slightly dimmer until active. */
.wp-nav__children {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 2px;
}
.wp-nav--child {
  padding-left: var(--wp-space-7);
  font-size: var(--wp-text-sm);
}
.wp-nav--child .wp-nav__icon {
  opacity: 0.75;
}
.wp-nav--child[data-active] .wp-nav__icon {
  opacity: 1;
}

/* Active-nav indicator — brand identity anchor #2.
 * The ::before strip overrides the global tokens.css accent-colored strip
 * (which also uses the wrong [data-active="true"] selector and never matches).
 * 3 px accent bar on the left edge; top/bottom inset keeps it from touching
 * the row corners. Works in both collapsed (icon-only) and expanded modes. */
.wp-nav[data-active]::before {
  content: "";
  position: absolute;
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 3px;
  background: var(--wp-accent-500);
  border-radius: var(--wp-radius-sm, 2px);
}

/* ── Task 9: Search input ──────────────────────────────────────────────── */
.wp-sidebar__search { margin: var(--wp-space-3) 0; }

/* ── Task 10: Count badge ──────────────────────────────────────────────── */
.wp-nav__count {
  margin-left: auto;
  font-size: var(--wp-text-xs);
  color: var(--wp-text-muted);
  background: var(--wp-bg-3);
  padding: 0 var(--wp-space-2);
  border-radius: var(--wp-radius-sm);
  min-width: 18px;
  text-align: center;
}

.wp-nav__count--health { font-weight: 600; }
.wp-nav__count--health[data-tone="danger"] {
  color: var(--wp-danger);
  background: color-mix(in oklab, var(--wp-danger) 16%, transparent);
}
.wp-nav__count--health[data-tone="warn"] {
  color: var(--wp-warn);
  background: color-mix(in oklab, var(--wp-warn) 16%, transparent);
}
/* Soft fills the active row with the accent, and the tint above goes under in it. */
:global(html[data-wp-look="soft"] .wp-nav[data-active] .wp-nav__count--health) { background: var(--wp-bg-1); }

/* Recents section CSS removed — Dashboard owns the recent surface now. */
</style>

### Fixed

- **Lock value now holds the references inside the option.** Locking a wildcard's value kept the option but let its `@references` roll again on every run, so "@Colour turtleneck sweater" came back in a new colour each time. The lock now keeps the pick of every reference inside the option, and of the references inside those, even when a rule or a filter would now narrow them differently; `{a|b}` choices in its text stay put too. This works for the row's lock button, WP Toggles' Lock value and a loop frame's lock. Locks made before this update hold the option only: click the lock off and on again (after a run) to hold its references too. If a held option has since been deleted from its wildcard, that spot rolls again and WP Debug says so.

- **A held row that is also value-locked holds its whole text across a loop's frames.** Before, a row with both Hold across run and a locked value kept its option but rolled the references inside it again on every frame (a held "@Colour t-shirt" came out white, beige, black). It now takes frame 0's text, as a held row does.
- **No more "Constraint never applied" / "Constraint source missing" warnings for locked targets.** A constraint whose target row is value-locked (by its lock button or a WP Toggles lock) counts that row as reached again, so WP Debug no longer lists a warning per constraint for every locked part of an outfit, and `next N` reaches count it.

### Improved

- **Jump to an option from a constraint pair.** The option ids in a constraint pair's card (the ↪ chips) are now buttons: in a wildcard's editor the option's row scrolls into view and flashes; on the canvas the row's editor opens on that option.

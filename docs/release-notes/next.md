### Added

- **WP Toggles, WP Slider, WP Slider 2D and WP Slider 3D work per loop frame, like WP Seeds.** After a WP Context Loop that runs more than one frame, these nodes show a **Frame** bar. Empty is Base, what every frame uses; pick a frame there or in the Loop's Edit frame (the two follow each other) and a switch you flip, a value you set or a point you drag goes into that frame only. Each row ends with a small frame icon, like the lock on a WP Seeds row: amber when the frame has its own value (click it to go back to Base), dim when the frame uses Base; the bar counts the rows with their own value. The variables, `$name.bool` / `$name.num`, words and outputs all follow the frame. A toggle that mutes, bypasses or locks, a slider whose levels mute or bypass, and a pad with a mute or bypass zone keep one value for every frame, since node modes can't change per frame.

### Fixed

- **WP Seeds opens in its normal view again.** A workflow with a WP Seeds node opened that node in its edit view (grips, bins, Add seed) every time it loaded. It now shows its seed rows as saved; the pencil in the node's toolbar still opens the edit view, and a brand-new Seeds node with no seeds still starts there.

# WP Slider

Several number sliders in one node. Each slider writes `$its_variable` (the number, your text, or the word of the range it is in), `$its_variable.num` always reads the number, and a slider can have an `INT` or `FLOAT` output.

<!-- video:start -->
<!-- video:end -->

<!-- fields:start -->
## On the node

- **upstream (in)** `context`: Optional Context to extend. Only nodes after this one see the slider variables.
- **Sliders**: Drag a slider's track or type the number in the box after it (its arrows step by the slider's step). Each slider writes its $variable when the run reaches the node: the number, your text, or the word of the range it is in. Hover a slider's name to see its whole name and what its variable gets now (a Text value with this node's $name.num filled in).
- **Pencil (toolbar)**: Select the node and the pencil in ComfyUI's selection toolbar opens the edit view: the grips to reorder, the row buttons, Add slider and Add label. Done goes back to the clean view, which shows only the sliders.
- **Pencil, globe, trash (row)**: Edit view only. The pencil opens the slider's own settings in a window with the row drawn on top as the node will show it; the globe keeps its variable internal (for rules only, never printed); the trash removes it. A new slider's variable shows in the Assembler.
- **Add slider / Add label**: A new slider (0 to 1, step 0.05), or a label that groups the sliders under it. Click a label (anywhere on it) to fold it; a folded label carries its sliders' output dots. Drag a slider's grip under a label to move it into that group; a dragged label takes its sliders along.
- **Frame**: Shown after a WP Context Loop that runs more than one frame, like WP Seeds' Frame. Empty is Base, what every frame uses. Pick a frame here or in the Loop's Edit frame (they follow each other) and a value you set goes into that frame only; the row's frame icon at its end turns amber (click it to put the frame back on Base) and the bar counts the rows with their own value. On Base the icon stays quietly amber on rows with a value of their own on some frame (the tooltip names them). A slider whose levels mute or bypass has one value for every frame (a globe on a frame).
- **context (out)** `context`: The Context with every slider variable added, and the numbers $name.num reads.
- **number outputs** `any`: One output per slider that has one, at the right of its row: an INT or a FLOAT (by default an INT when the slider writes 0 decimals, else a FLOAT; the slider's window can pick either), so it wires into a sampler's steps or cfg, a LoRA strength or any number input. Up to 16.

## Editing

- **Name**: Shown on the row and on its output.
- **Variable**: What the slider writes. It follows the name until you change it. Show puts it under the name, with the picked word in Words mode.
- **Range**: Min, Max and Step of the track, and how many decimals the number is written with (0 writes a whole number, and an Auto output is then an INT). The value is rounded to those decimals. The fields keep each other in step: fewer decimals round the step (0 decimals turns a 0.05 step into 1) and the ends, a finer step adds decimals, and a min past the max moves the max with it.
- **Snap to step**: On (the default), a drag lands on the step: 0, 0.05, 0.1 … Hold Shift while dragging to land on any value the decimals can write (0.37); Ctrl (⌘ on a Mac) does that and skips the marks too. Off, every drag does that, and the arrows still move by the step.
- **Value: Number**: The variable gets the number as text, e.g. 0.45 or 28.
- **Value: Text**: The variable gets your text, which can read the slider's own number as $name.num and any other $variable: (intricate details:$detail.num) prints (intricate details:1.2). A text box like the Assembler's, with $ suggestions.
- **Value: Words**: Ranges, each with a word and an optional negative: the variable gets the word of the first range whose up to is at least the number; the last range catches the rest. 0 to 0.3 close-up, to 0.7 medium shot, the rest wide shot. The window marks the range the number is in now. Around the word (optional) sets the word into a text where it says {word}: {word} clothes writes green clothes, and the text can read other $variables.
- **$name.num**: Reads the slider's number whatever the variable holds (like $name.bool for a toggle), in a template, a derivation or another text. A derivation can test it with is above or is below. For any other variable it reads the value when that already is a number, else nothing.
- **Style**: How the slider is drawn. Row: the name, then a thin track. Bar: the whole row is the track, with the name inside it (a LoRA strength you drag anywhere on). Fader: an upright track with its value on top and the name under it; faders next to each other stand side by side, and their output dots line up on a list of their names at the right. The edit view draws every slider as a row or bar.
- **Looks**: An icon before the name and colours for the icon, the name and the track.
- **Group**: Which label it sits under. You can also drag the slider's grip under another label, or above the first one.
- **Advanced**: Folded under the main fields; its header says what is set (2 levels · Locked · Negative …), and it opens on its own for a slider with levels or a lock.
- **Negative**: Advanced. Words to keep out of the image, carried by the slider's variable to an Assembler that prints it. In Words mode the picked word's negative is added after it, or goes where it says {neg} ({neg}, blurry). It can read other negatives with $name.neg, and a Text value carries the negatives of the $variables it reads.
- **Levels (run, mute, bypass)**: Advanced. Split the value into ranges like Words (up to 0.5, the last catches the rest), each set to Run, Mute or Bypass. The row gets one dot at its front (faders side by side list their dots by name at the strip's left): wire a node (or a WP Node Group) into it and it takes the mode of the range the value is in. Each range can also pick canvas groups, which take that range's mode while the value is in it and run otherwise. Untick Wire dot in front of the row to drive only groups. When several sliders or toggles drive one node, Mute beats Bypass beats Run.
- **Lock value**: Advanced. The value can't be dragged or typed on the node; a lock shows on the row, and clicking it unlocks. The edit view has a lock on every row.
- **Marks**: Advanced. Ticks along the track: where each Words range ends, else on the steps (at most 9, evenly spaced).
- **INT / FLOAT output**: Advanced. Show an output with the number. Off for a new slider; leave it off for a slider only prompts and rules read. Auto makes it an INT at 0 decimals, else a FLOAT; INT sends the number rounded to a whole number, FLOAT sends it at the slider's decimals.
<!-- fields:end -->

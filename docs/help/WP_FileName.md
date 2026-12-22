# WP File Name

Names saved images after what the run picked: `$character/$outfit_%date%` becomes a folder and a file name with nothing your system refuses in it. Wire **name** into Save Image's `filename_prefix`.

<!-- video:start -->
<!-- video:end -->

<!-- fields:start -->
## On the node

- **context (in)** `context`: Optional. The Context whose variables the name uses: wire in the last one before the Assembler. After WP Image Filter, use the Filter's own context output, so the names follow the images it kept.
- **text (in)** `STRING`: Optional. Any text from another node, such as a checkpoint's name. Write $text where it goes. With this the node needs no Context.
- **Name**: What the file is called. Type words, $variables (accessors such as $outfit.COLOR work too) and date words. A / makes a folder: $character/$outfit saves into a folder per character.
- **Variable**: Lists every variable this node can read and adds the one you pick. Typing $ in the name does the same.
- **Date, seed**: Adds the date, the time, the seed, the loop frame or the picture's size. Save Image fills in the size; this node fills in the rest.
- **Words**: What joins the words of one value: red-coat, red_coat or red coat.
- **Longest value**: The most letters one value may add (5 to 200, 40 to start). A longer one is cut at a word.
- **Preview**: The folders and the name the next run gives, worked out by the same code as the run. In a Context Loop it shows the frame picked under the Loop's Edit frame.
- **Last run**: The names the last run gave, one per loop frame.
- **name (out)** `STRING`: Wire it into Save Image's filename_prefix, or into any save node that takes a name as text. In a loop it gives one name per frame.
<!-- fields:end -->

## Words it fills in

`%date%` (2026-12-22, or your own order with `%date:dd.MM.yyyy%`), `%time%`, `%seed%` (the last WP Context's) and `%frame%` (the loop frame). `%width%` and `%height%` are filled in by Save Image.

## How a value is tidied

Characters a file name can't hold, line breaks, prompt weights and LoRA tags go, words are joined, and a long value is cut at a word. Only a `/` you type makes a folder. An empty value leaves with its separator.

## Tips

- It works without a Context: wire any text into **text** and write `$text`.
- In a WP Context Loop each frame gets its own name. Several images per frame are numbered under that name. Save before any node that joins the frames into one batch.
- After WP Image Filter, wire the Filter's own **context** output in, so the names follow the images it kept.
- Save Image adds `_00001_` itself, so nothing is overwritten.

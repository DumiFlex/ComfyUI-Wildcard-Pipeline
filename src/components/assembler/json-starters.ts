/**
 * Starting layouts for a JSON prompt: the JSON two image models read, with
 * `$variables` where a wildcard usually goes. A variable nothing sets leaves
 * its line out of the prompt, so a layout works before every name in it is
 * replaced.
 *
 * Names and their order follow each model's own guide. Ideogram 4 was trained
 * on captions with the names in this order, so keep it.
 */

export interface JsonStarter {
  id: string;
  label: string;
  hint: string;
  /** The template; `main` is what the Assembler's text said, if anything. */
  build: (main: string) => string;
}

const layout = (value: unknown): string => JSON.stringify(value, null, 2);

export const JSON_STARTERS: readonly JsonStarter[] = [
  {
    id: "ideogram-photo",
    label: "Ideogram 4 · photo",
    hint: "Description, camera and light, background and elements",
    build: (main) => layout({
      high_level_description: main || "a photo of $subject $place",
      style_description: {
        aesthetics: "$mood",
        lighting: "$light",
        photo: "$camera",
        medium: "photograph",
      },
      compositional_deconstruction: {
        background: "$place",
        elements: [{ type: "obj", desc: "$subject" }],
      },
    }),
  },
  {
    id: "ideogram-poster",
    label: "Ideogram 4 · poster with text",
    hint: "An art style and words to letter; $headline prints as it is",
    build: (main) => layout({
      high_level_description: main || "a poster of $subject",
      style_description: {
        aesthetics: "$mood",
        lighting: "$light",
        medium: "graphic_design",
        art_style: "$style",
      },
      compositional_deconstruction: {
        background: "$place",
        elements: [
          { type: "obj", desc: "$subject" },
          { type: "text", text: "$headline", desc: "large bold headline at the top" },
        ],
      },
    }),
  },
  {
    id: "flux2",
    label: "FLUX.2",
    hint: "Scene, subjects, style, light and camera",
    build: (main) => layout({
      scene: main || "$place",
      subjects: [{ description: "$subject", position: "in the center", action: "$pose" }],
      style: "$style",
      lighting: "$light",
      mood: "$mood",
      camera: { angle: "eye level", lens: "$camera" },
    }),
  },
];

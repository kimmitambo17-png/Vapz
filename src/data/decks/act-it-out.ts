export interface ActItOutPrompt {
  id: string;
  label: string;
  nsfw?: boolean;
}

export const ACT_IT_OUT_PROMPTS: ActItOutPrompt[] = [
  { id: "act-01", label: "Pouring water into a cup" },
  { id: "act-02", label: "Climbing a ladder" },
  { id: "act-03", label: "Parallel parking with no power steering" },
  { id: "act-04", label: "Trying to sneeze quietly in a library" },
  { id: "act-05", label: "Untangling Christmas lights" },
  { id: "act-06", label: "Defusing a bomb" },
  { id: "act-07", label: "Flipping a pancake and missing" },
  { id: "act-08", label: "Walking on hot sand barefoot" },
  { id: "act-09", label: "Eating spaghetti without using hands" },
  { id: "act-10", label: "Putting on a too-tight jacket" },
  { id: "act-11", label: "Carrying a stack of pizza boxes uphill" },
  { id: "act-12", label: "Opening a stubborn jar lid" },
  { id: "act-13", label: "Trying to catch a mosquito in mid-air" },
  { id: "act-14", label: "Swimming against a strong current" },
  { id: "act-15", label: "Shoveling heavy wet snow" },
  { id: "act-16", label: "Brushing teeth with a broken handle" },
  { id: "act-17", label: "Mowing a lawn in flip-flops" },
  { id: "act-18", label: "Ironing a shirt while rushing for work" },
  { id: "act-19", label: "Riding a unicycle" },
  { id: "act-20", label: "Typing on a keyboard with boxing gloves" },
  { id: "act-21", label: "Checking for wifi bars on a rooftop" },
  { id: "act-22", label: "Hiding from a loud neighbor" },
  { id: "act-23", label: "Putting together flat-pack furniture with no manual" },
  { id: "act-24", label: "Juggling three fragile eggs" },
  { id: "act-25", label: "Stepping in a puddle with socks on" },
  { id: "act-26", label: "Waiting in a Huduma queue for four hours" },
  { id: "act-27", label: "Trying not to laugh in church" },
  { id: "act-28", label: "Swatting a wasp at a picnic" },
  { id: "act-29", label: "Pouring cereal and realizing there is no milk" },
  { id: "act-30", label: "Chasing a runaway shopping cart" },
  { id: "act-31", label: "Putting on a condom", nsfw: true },
  { id: "act-32", label: "Pulling out at the last second", nsfw: true },
  { id: "act-33", label: "Pretending to fake an orgasm", nsfw: true },
  { id: "act-34", label: 'Faking a "wrong room" walk-in during a hookup', nsfw: true },
  { id: "act-35", label: "Trying to sneak out of a window after a one-night stand", nsfw: true },
];

export function filterActItOutPrompts(
  prompts: ActItOutPrompt[],
  allowNsfw: boolean
): ActItOutPrompt[] {
  if (allowNsfw) {
    return prompts;
  }
  return prompts.filter((prompt) => !prompt.nsfw);
}

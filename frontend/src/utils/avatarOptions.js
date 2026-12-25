export const AVATAR_OPTIONS = {

  style: ["toon-head", "avataaars", "adventurer"],

  hair_style: [
    "short", "long", "curly",
    "wavy", "bun", "bob"
  ],

  hair_color: [
    "black", "brown", "blonde",
    "red", "pink", "purple", "silver"
  ],

  skin_tone: [
    "fair", "light", "medium",
    "tan", "brown", "deep"
  ],

  expression: [
    "happy", "calm", "playful", "thoughtful"
  ],

  accessory: [
    "none", "glasses", "sunglasses"
  ],

  outfit: [
    "casual", "hoodie", "sweater", "formal"
  ],

  outfit_color: [
    "purple", "blue", "green",
    "black", "white", "pink", "brown"
  ],

  hobby: [
    "none", "reading", "writing", "music",
    "movies", "art", "coding", "fitness",
    "sports", "travel", "photography",
    "gaming", "nature", "dance", "cooking"
  ],

  background: [
    "lavender", "rose", "mint", "sky",
    "peach", "blue", "charcoal", "cream"
  ]

};


export const HOBBY_ICONS = {

  reading: "📚",
  writing: "✍️",
  music: "🎧",
  movies: "🎬",
  art: "🎨",
  coding: "💻",
  fitness: "💪",
  sports: "⚽",
  travel: "✈️",
  photography: "📷",
  gaming: "🎮",
  nature: "🌿",
  dance: "💃",
  cooking: "🍳"

};


export function createDefaultAvatar() {

  const bytes = crypto.getRandomValues(
    new Uint8Array(16)
  );

  const seed = Array.from(bytes)
    .map(byte =>
      byte.toString(16).padStart(2, "0")
    )
    .join("");

  return {

    version: 1,
    style: "toon-head",
    seed,

    hair_style: "long",
    hair_color: "black",
    skin_tone: "medium",
    expression: "happy",
    accessory: "none",
    outfit: "casual",
    outfit_color: "purple",
    hobby: "none",
    background: "lavender"

  };

}
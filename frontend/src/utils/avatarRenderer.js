import {
  Avatar,
  Style,
  OptionsDescriptor
} from "@dicebear/core";

import avataaars from "@dicebear/styles/avataaars.json"
  with { type: "json" };

import adventurer from "@dicebear/styles/adventurer.json"
  with { type: "json" };

import toonHead from "@dicebear/styles/toon-head.json"
  with { type: "json" };


const styles = {
  "toon-head": new Style(toonHead),
  avataaars: new Style(avataaars),
  adventurer: new Style(adventurer)
};


const descriptors = Object.fromEntries(

  Object.entries(styles).map(
    ([name, style]) => [

      name,

      new OptionsDescriptor(style).toJSON()

    ]
  )

);


const HAIR_COLORS = {

  black: "#252329",
  brown: "#79513A",
  blonde: "#E7C276",
  red: "#B74C37",
  pink: "#D97CA8",
  purple: "#8665BF",
  silver: "#C5C8D0"

};


const SKIN_COLORS = {

  fair: "#F8DCCB",
  light: "#EDC5A5",
  medium: "#C9976A",
  tan: "#AE7953",
  brown: "#855437",
  deep: "#543422"

};


const BACKGROUND_COLORS = {

  lavender: "#D8CEF4",
  rose: "#F4CCD9",
  mint: "#BFE5D4",
  sky: "#BBDDF4",
  peach: "#F5D3B8",
  blue: "#91A6E6",
  charcoal: "#393B4F",
  cream: "#F3E8CF"

};


const OUTFIT_COLORS = {

  purple: "#8057C4",
  blue: "#4B81C4",
  green: "#569B83",
  black: "#292B38",
  white: "#EEEFF4",
  pink: "#D984AA",
  brown: "#997358"

};


function setVariant(
  options,
  descriptor,
  component,
  ...candidates
) {

  const key = `${component}Variant`;

  const available = descriptor[key]?.values || [];

  const selected = candidates.find(
    candidate => available.includes(candidate)
  );

  if (selected) {

    options[key] = [selected];

  }

}


function setProbability(
  options,
  descriptor,
  component,
  value
) {

  const key = `${component}Probability`;

  if (descriptor[key]) {

    options[key] = value;

  }

}


function setColor(
  options,
  descriptor,
  key,
  color
) {

  if (descriptor[key]) {

    options[key] = [color];

  }

}


export function renderAvatar(configuration) {

  const styleName = Object.hasOwn(
    styles,
    configuration.style
  )
    ? configuration.style
    : "toon-head";

  const descriptor = descriptors[styleName];

  const options = {

    seed: configuration.seed,

    size: 256,

    backgroundColor: [
      BACKGROUND_COLORS[configuration.background]
      || BACKGROUND_COLORS.lavender
    ]

  };


  const variant = (component, ...values) =>
    setVariant(
      options, descriptor, component, ...values
    );

  const probability = (component, value) =>
    setProbability(
      options, descriptor, component, value
    );

  const color = (key, value) =>
    setColor(
      options, descriptor, key, value
    );


  color(
    "hairColor",
    HAIR_COLORS[configuration.hair_color]
    || HAIR_COLORS.black
  );

  color(
    "skinColor",
    SKIN_COLORS[configuration.skin_tone]
    || SKIN_COLORS.medium
  );


  if (styleName === "toon-head") {

    color(
      "clothesColor",
      OUTFIT_COLORS[configuration.outfit_color]
      || OUTFIT_COLORS.purple
    );

    probability("beard", 0);

    probability("hair", 100);


    const frontHairOptions =
      descriptor.hairVariant?.values || [];

    const frontHair = frontHairOptions.find(

      value => !/bun|undercut/i.test(value)

    );


    switch (configuration.hair_style) {

      case "bun":

        variant("hair", "bun");

        probability("rearHair", 0);

        break;


      case "wavy":

        variant("hair", frontHair);

        variant(
          "rearHair",
          "longWavy"
        );

        probability("rearHair", 100);

        break;


      case "long":

        variant("hair", frontHair);

        variant(
          "rearHair",
          "longStraight",
          "longWavy",
          "neckHigh"
        );

        probability("rearHair", 100);

        break;


      default:

        variant("hair", "undercut");

        probability("rearHair", 0);

    }

    variant("mouth", "smile");

  }


  else if (styleName === "avataaars") {

    const hair = {

      short: "shortFlat",
      long: "straight01",
      curly: "curly",
      wavy: "shortWaved",
      bun: "bun",
      bob: "bob"

    };

    const mouth = {

      happy: "smile",
      calm: "default",
      playful: "tongue",
      thoughtful: "serious"

    };

    const eyes = {

      happy: "happy",
      calm: "default",
      playful: "wink",
      thoughtful: "side"

    };

    const clothes = {

      casual: "shirtCrewNeck",
      hoodie: "hoodie",
      sweater: "collarAndSweater",
      formal: "blazerAndShirt"

    };


    variant(
      "top",
      hair[configuration.hair_style] || hair.short
    );

    probability("top", 100);

    variant(
      "mouth",
      mouth[configuration.expression] || mouth.happy
    );

    variant(
      "eyes",
      eyes[configuration.expression] || eyes.happy
    );

    variant(
      "clothes",
      clothes[configuration.outfit] || clothes.casual
    );

    color(
      "clothesColor",
      OUTFIT_COLORS[configuration.outfit_color]
      || OUTFIT_COLORS.purple
    );

    probability("facialHair", 0);

    probability(
      "accessories",
      configuration.accessory === "none" ? 0 : 100
    );

    if (configuration.accessory !== "none") {

      variant(
        "accessories",
        configuration.accessory === "sunglasses"
          ? "sunglasses"
          : "round"
      );

    }

  }


  else {

    variant(
      "hair",
      configuration.hair_style === "short"
        ? "short01"
        : "long01"
    );

    probability("hair", 100);

    variant("glasses", "variant01");

    probability(
      "glasses",
      configuration.accessory === "none" ? 0 : 100
    );

    probability("earrings", 0);

  }


  return new Avatar(
    styles[styleName],
    options
  ).toDataUri();

}
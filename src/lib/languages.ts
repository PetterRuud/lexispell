export const languages = [
  {
    code: "nb-NO",
    label: "Bokmål",
    nativeName: "Norsk bokmål",
    yourCode: "no-NB",
    placeholder: "Skriv brevet her…",
    sample: `Kjære nabo,

Vi vil gjerne invitere dere til somerfest i hagen lørdag. Vennligst gi oss beskjed om dere kan komme.

Med vennlig hilsen
Anna`,
  },
  {
    code: "nn-NO",
    label: "Nynorsk",
    nativeName: "Norsk nynorsk",
    yourCode: "NO-NY",
    placeholder: "Skriv brevet her…",
    sample: `Kjære nabo,

Me vil gjerne invitere dykk til somarfest i hagen laurdag. Ver venleg og sei ifrå om de kan koma.

Med venleg helsing
Anna`,
  },
  {
    code: "en",
    label: "English",
    nativeName: "English",
    yourCode: "en",
    placeholder: "Write the letter here…",
    sample: `Dear neighbour,

We would like to invite you to the summer festival on Saterday. Please let us know if you can come.

Kind regards
Anna`,
  },
] as const;

export type LanguageCode = (typeof languages)[number]["code"];

export function languageByCode(code: LanguageCode) {
  const match = languages.find((language) => language.code === code);
  if (!match) {
    throw new Error(`Unknown language: ${code}`);
  }
  return match;
}

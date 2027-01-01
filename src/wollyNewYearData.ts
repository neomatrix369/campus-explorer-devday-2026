/** Representative public New Year fireworks, ordered by local midnight. */
export interface NewYearCity {
  name: string;
  country: string;
  countryCode: string;
  flag: string;
  /** UTC offset in minutes in effect on 31 December 2026. */
  utcOffsetMinutes: number;
  /** Published show runtime in minutes. Null means no reliable runtime found. */
  fireworkMinutes: number | null;
  /** Source for the show and runtime, or an explicit explanation when unknown. */
  source: string;
}

/**
 * Runtime references are published event runtimes, not guarantees for the
 * 2026–27 edition unless the source names that edition. Unknown runtimes stay
 * null and receive a clearly marked median-runtime playback estimate so the
 * first and last inhabited time zones still appear in the relay.
 */
export const newYearCities: readonly NewYearCity[] = [
  {
    name: "Kiritimati",
    country: "Kiribati",
    countryCode: "KI",
    flag: "🇰🇮",
    utcOffsetMinutes: 840,
    fireworkMinutes: null,
    source: "No reliable published New Year fireworks runtime located.",
  },
  {
    name: "Wharekauri · Chatham Islands",
    country: "New Zealand",
    countryCode: "NZ",
    flag: "🇳🇿",
    utcOffsetMinutes: 825,
    fireworkMinutes: null,
    source: "No reliable published New Year fireworks runtime located.",
  },
  {
    name: "Auckland",
    country: "New Zealand",
    countryCode: "NZ",
    flag: "🇳🇿",
    utcOffsetMinutes: 780,
    fireworkMinutes: 5,
    source: "SkyCity, 2026 countdown: https://www.skycityentertainmentgroup.com/news-media/news-media/sky-tower-fireworks-and-projections-to-lead-new-zealand-into-2026/",
  },
  {
    name: "Sydney",
    country: "Australia",
    countryCode: "AU",
    flag: "🇦🇺",
    utcOffsetMinutes: 660,
    fireworkMinutes: 12 + 10 / 60,
    source: "ABC News, full 2026 midnight show runtime 12:10: https://www.abc.net.au/news/2026-01-01/sydney-s-new-year-s-eve-fireworks-in-full/106191094",
  },
  {
    name: "Guam · U.S. Pacific",
    country: "United States",
    countryCode: "US",
    flag: "🇺🇸",
    utcOffsetMinutes: 600,
    fireworkMinutes: null,
    source: "U.S. Pacific territory timezone; no reliable published runtime located.",
  },
  {
    name: "Taipei · Singapore",
    country: "Taiwan · Singapore",
    countryCode: "TW-SG",
    flag: "🇹🇼 🇸🇬",
    utcOffsetMinutes: 480,
    fireworkMinutes: null,
    source: "Taipei 101, 2027 show approximately six minutes: https://www.taipei-101.com.tw/en/newscontent/n20261208001-TAIPEI-101-Unveils-; Singapore government, 2026 Kallang Basin show: https://isomer-user-content.by.gov.sg/98/8d9e2c31-f2de-4ab7-b18e-6a7e7f0a2246/Annex%20-%20One%20Countdown%202026.pdf",
  },
  {
    name: "Dubai",
    country: "United Arab Emirates",
    countryCode: "AE",
    flag: "🇦🇪",
    utcOffsetMinutes: 240,
    fireworkMinutes: 8 + 43 / 60,
    source: "Emaar documented the 2020 Burj Khalifa pyrotechnic show at 8:43: https://ma.emaar.com/en/press-release-listing/new-years-eve-show/",
  },
  {
    name: "Paris",
    country: "France",
    countryCode: "FR",
    flag: "🇫🇷",
    utcOffsetMinutes: 60,
    fireworkMinutes: 10,
    source: "City of Paris, 2027 Champs-Élysées display: https://www.paris.fr/en/pages/all-the-details-about-the-new-year-s-eve-fireworks-display-on-the-champs-elysees-37778",
  },
  {
    name: "London",
    country: "United Kingdom",
    countryCode: "GB",
    flag: "🇬🇧",
    utcOffsetMinutes: 0,
    fireworkMinutes: 12,
    source: "Greater London Authority, annual show lasts 12 minutes: https://www.london.gov.uk/london-welcomes-new-year-spectacular-fireworks-display",
  },
  {
    name: "Rio de Janeiro",
    country: "Brazil",
    countryCode: "BR",
    flag: "🇧🇷",
    utcOffsetMinutes: -180,
    fireworkMinutes: 12,
    source: "Associated Press, Copacabana 2026 show reported as 12 minutes: https://apnews.com/article/33d891df335fd824b29cff8994c61ca9",
  },
  {
    name: "New York · Eastern",
    country: "United States",
    countryCode: "US",
    flag: "🇺🇸",
    utcOffsetMinutes: -300,
    fireworkMinutes: null,
    source: "Representative U.S. Eastern timezone city; no reliable published runtime located.",
  },
  {
    name: "Chicago · Central",
    country: "United States",
    countryCode: "US",
    flag: "🇺🇸",
    utcOffsetMinutes: -360,
    fireworkMinutes: null,
    source: "Representative U.S. Central timezone city; no reliable published runtime located.",
  },
  {
    name: "Denver · Mountain",
    country: "United States",
    countryCode: "US",
    flag: "🇺🇸",
    utcOffsetMinutes: -420,
    fireworkMinutes: null,
    source: "Representative U.S. Mountain timezone city; no reliable published runtime located.",
  },
  {
    name: "Los Angeles · Pacific",
    country: "United States",
    countryCode: "US",
    flag: "🇺🇸",
    utcOffsetMinutes: -480,
    fireworkMinutes: null,
    source: "Representative U.S. Pacific timezone city; no reliable published runtime located.",
  },
  {
    name: "Anchorage · Alaska",
    country: "United States",
    countryCode: "US",
    flag: "🇺🇸",
    utcOffsetMinutes: -540,
    fireworkMinutes: null,
    source: "Representative U.S. Alaska timezone city; no reliable published runtime located.",
  },
  {
    name: "Honolulu · Hawaii",
    country: "United States",
    countryCode: "US",
    flag: "🇺🇸",
    utcOffsetMinutes: -600,
    fireworkMinutes: null,
    source: "Representative U.S. Hawaii timezone city; no reliable published runtime located.",
  },
  {
    name: "Pago Pago · American Samoa",
    country: "United States · American Samoa",
    countryCode: "AS",
    flag: "🇦🇸",
    utcOffsetMinutes: -660,
    fireworkMinutes: null,
    source: "Last inhabited UTC offset; no reliable published New Year fireworks runtime located.",
  },
];

export interface CaptionWord {
  text: string;
  appearAt: number; // in seconds
  style?: "sans" | "serif-italic" | "serif-bold" | "sans-bold";
  color?: "white" | "silver" | "yellow" | "green";
  lineBreakAfter?: boolean;
}

export interface CaptionPhrase {
  id: number;
  start: number; // in seconds
  end: number;   // in seconds
  words: CaptionWord[];
}

export const AVY_CAPTIONS: CaptionPhrase[] = [
  // 0.00 - 2.10: "A.V.TV's 70,000 editing course,"
  {
    id: 1,
    start: 0.00,
    end: 2.10,
    words: [
      { text: "AVY TV's", appearAt: 0.10, style: "sans-bold", color: "white" },
      { text: "₹70,000", appearAt: 0.60, style: "serif-bold", color: "yellow", lineBreakAfter: true },
      { text: "Editing Course,", appearAt: 1.36, style: "serif-italic", color: "silver" },
    ],
  },
  // 2.28 - 4.80: "the same course,"
  {
    id: 2,
    start: 2.28,
    end: 4.80,
    words: [
      { text: "The", appearAt: 2.30, style: "sans", color: "silver" },
      { text: "SAME", appearAt: 2.76, style: "sans-bold", color: "yellow" },
      { text: "Course,", appearAt: 2.92, style: "serif-bold", color: "white" },
    ],
  },
  // 5.12 - 6.20: "the same module, everything,"
  {
    id: 3,
    start: 5.10,
    end: 6.20,
    words: [
      { text: "The Same", appearAt: 5.12, style: "sans", color: "silver" },
      { text: "Module,", appearAt: 5.25, style: "serif-bold", color: "white" },
      { text: "EVERYTHING.", appearAt: 5.80, style: "sans-bold", color: "yellow" },
    ],
  },
  // 6.40 - 8.10: "Ditto, the same bus, the price is different."
  {
    id: 4,
    start: 6.35,
    end: 8.10,
    words: [
      { text: "DITTO.", appearAt: 6.40, style: "sans-bold", color: "yellow" },
      { text: "The Same Base.", appearAt: 6.82, style: "sans", color: "white", lineBreakAfter: true },
      { text: "Price is", appearAt: 7.30, style: "sans", color: "silver" },
      { text: "DIFFERENT.", appearAt: 7.60, style: "serif-bold", color: "yellow" },
    ],
  },
  // 8.30 - 10.60: "I have analyzed the same 70,000 A.V. course,"
  {
    id: 5,
    start: 8.25,
    end: 10.60,
    words: [
      { text: "I have", appearAt: 8.30, style: "sans", color: "silver" },
      { text: "ANALYZED", appearAt: 8.60, style: "sans-bold", color: "white", lineBreakAfter: true },
      { text: "the same", appearAt: 8.84, style: "sans", color: "silver" },
      { text: "₹70,000 Course,", appearAt: 9.30, style: "serif-bold", color: "yellow" },
    ],
  },
  // 12.26 - 15.32: "every single step, the same to the same,"
  {
    id: 6,
    start: 12.20,
    end: 15.32,
    words: [
      { text: "Every", appearAt: 12.26, style: "sans", color: "silver" },
      { text: "Single Step,", appearAt: 12.70, style: "serif-bold", color: "white", lineBreakAfter: true },
      { text: "The Same", appearAt: 13.84, style: "sans-bold", color: "yellow" },
      { text: "To The Same,", appearAt: 14.50, style: "serif-italic", color: "white" },
    ],
  },
  // 15.54 - 17.66: "the same for you, the same for the 999 A.V."
  {
    id: 7,
    start: 15.50,
    end: 17.66,
    words: [
      { text: "Same For You,", appearAt: 15.54, style: "sans", color: "white", lineBreakAfter: true },
      { text: "Same for the", appearAt: 16.30, style: "sans", color: "silver" },
      { text: "₹999 AVY.", appearAt: 16.80, style: "serif-bold", color: "yellow" },
    ],
  },
  // 17.80 - 19.95: "And yes, in this A.I. video editing is included."
  {
    id: 8,
    start: 17.75,
    end: 19.95,
    words: [
      { text: "And Yes,", appearAt: 17.80, style: "serif-italic", color: "silver" },
      { text: "A.I. Video Editing", appearAt: 18.28, style: "sans-bold", color: "green", lineBreakAfter: true },
      { text: "is", appearAt: 19.30, style: "sans", color: "silver" },
      { text: "INCLUDED.", appearAt: 19.50, style: "serif-bold", color: "yellow" },
    ],
  },
  // 20.02 - 22.10: "If you are not going to get the 70,000, then take this."
  {
    id: 9,
    start: 20.00,
    end: 22.10,
    words: [
      { text: "If Not Getting ₹70k,", appearAt: 20.05, style: "sans", color: "silver", lineBreakAfter: true },
      { text: "THEN", appearAt: 21.40, style: "sans", color: "white" },
      { text: "TAKE THIS.", appearAt: 21.75, style: "serif-bold", color: "yellow" },
    ],
  },
  // 22.35 - 24.80: "The 999 A.V. is now going to be in the live class."
  {
    id: 10,
    start: 22.35,
    end: 24.80,
    words: [
      { text: "The ₹999 AVY", appearAt: 22.42, style: "serif-bold", color: "white", lineBreakAfter: true },
      { text: "Now in", appearAt: 23.36, style: "sans", color: "silver" },
      { text: "LIVE CLASS.", appearAt: 24.00, style: "sans-bold", color: "yellow" },
    ],
  },
  // 25.10 - 27.90: "Take it away and roll it. They are all the same course."
  {
    id: 11,
    start: 25.10,
    end: 27.90,
    words: [
      { text: "Take it away & roll it.", appearAt: 25.26, style: "sans", color: "silver", lineBreakAfter: true },
      { text: "They're All The", appearAt: 26.64, style: "sans", color: "white" },
      { text: "SAME COURSE.", appearAt: 27.20, style: "serif-bold", color: "yellow" },
    ],
  },
];

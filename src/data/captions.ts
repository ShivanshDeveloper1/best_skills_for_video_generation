export interface CaptionWord {
  text: string;
  appearAt: number; // seconds from start of video
  style: "serif-italic" | "sans" | "sans-bold";
  color: "white" | "silver" | "red";
  lineBreakAfter?: boolean;
}

export interface CaptionPhrase {
  id: number;
  start: number; // seconds
  end: number;   // seconds
  spokenHint: string;
  words: CaptionWord[];
}

export const CAPTION_PHRASES: CaptionPhrase[] = [
  {
    id: 1,
    start: 0.27,
    end: 1.72,
    spokenHint: "Kya bhai, Class 12th walon",
    words: [
      { text: "Class", appearAt: 0.35, style: "sans", color: "silver" },
      { text: "12th", appearAt: 0.62, style: "serif-italic", color: "red" },
      { text: "Students", appearAt: 0.92, style: "serif-italic", color: "white" },
    ],
  },
  {
    id: 2,
    start: 2.00,
    end: 4.25,
    spokenHint: "Physics, Chemistry mein ventilator par aa gaye ho?",
    words: [
      { text: "Physics & Chemistry", appearAt: 2.02, style: "sans", color: "white", lineBreakAfter: true },
      { text: "on", appearAt: 2.65, style: "sans", color: "silver" },
      { text: "Ventilator?", appearAt: 2.88, style: "serif-italic", color: "red" },
    ],
  },
  {
    id: 3,
    start: 5.00,
    end: 7.15,
    spokenHint: "Ek chapter dhang se samajh nahi aa raha hai",
    words: [
      { text: "Not Even", appearAt: 5.02, style: "sans", color: "silver" },
      { text: "One Chapter", appearAt: 5.38, style: "serif-italic", color: "white" },
      { text: "Clear?", appearAt: 6.00, style: "serif-italic", color: "red" },
    ],
  },
  {
    id: 4,
    start: 10.25,
    end: 11.75,
    spokenHint: "Half yearly Exam nikaal li",
    words: [
      { text: "Half-Yearly", appearAt: 10.30, style: "serif-italic", color: "white" },
      { text: "Exam", appearAt: 10.82, style: "sans", color: "silver" },
    ],
  },
  {
    id: 5,
    start: 11.82,
    end: 13.50,
    spokenHint: "mushkil se pass ho gaye",
    words: [
      { text: "Barely", appearAt: 11.86, style: "sans", color: "silver" },
      { text: "Passed.", appearAt: 12.30, style: "serif-italic", color: "red" },
    ],
  },
  {
    id: 6,
    start: 13.95,
    end: 15.50,
    spokenHint: "Lekin ab Pre-Boards aa rahi hain",
    words: [
      { text: "Now", appearAt: 13.98, style: "sans", color: "silver" },
      { text: "Pre-Boards", appearAt: 14.28, style: "serif-italic", color: "red" },
      { text: "Are Here.", appearAt: 14.75, style: "sans", color: "white" },
    ],
  },
  {
    id: 7,
    start: 18.45,
    end: 20.80,
    spokenHint: "Confidence gir jaata hai paper likhne baithte ho to",
    words: [
      { text: "Confidence", appearAt: 18.48, style: "serif-italic", color: "white" },
      { text: "Drops", appearAt: 19.05, style: "sans-bold", color: "red", lineBreakAfter: true },
      { text: "in the Exam?", appearAt: 19.48, style: "serif-italic", color: "silver" },
    ],
  },
  {
    id: 8,
    start: 23.95,
    end: 25.15,
    spokenHint: "to tension mat lo bhai",
    words: [
      { text: "Don't", appearAt: 23.98, style: "sans", color: "white" },
      { text: "Panic.", appearAt: 24.30, style: "serif-italic", color: "red" },
    ],
  },
  {
    id: 9,
    start: 25.60,
    end: 27.30,
    spokenHint: "Success 100% aapke liye",
    words: [
      { text: "Success", appearAt: 25.63, style: "serif-italic", color: "white" },
      { text: "100%", appearAt: 26.08, style: "sans-bold", color: "red" },
    ],
  },
  {
    id: 10,
    start: 27.35,
    end: 29.25,
    spokenHint: "ek aisi Oxygen Class leke aa rahe hain",
    words: [
      { text: "Oxygen", appearAt: 27.38, style: "serif-italic", color: "red" },
      { text: "Class", appearAt: 27.85, style: "sans", color: "white" },
    ],
  },
  {
    id: 11,
    start: 29.42,
    end: 31.75,
    spokenHint: "jismein aapko har woh secret bataye jayenge",
    words: [
      { text: "Every", appearAt: 29.48, style: "sans", color: "silver" },
      { text: "Exam Secret", appearAt: 29.95, style: "serif-italic", color: "red", lineBreakAfter: true },
      { text: "Revealed.", appearAt: 30.55, style: "sans", color: "white" },
    ],
  },
  {
    id: 12,
    start: 32.10,
    end: 34.95,
    spokenHint: "Class 12th Physics aur Chemistry Board Exam ke liye",
    words: [
      { text: "Class 12th", appearAt: 32.13, style: "sans", color: "white" },
      { text: "Physics & Chemistry", appearAt: 33.10, style: "serif-italic", color: "red", lineBreakAfter: true },
      { text: "Board Exam", appearAt: 33.95, style: "sans", color: "silver" },
    ],
  },
  {
    id: 13,
    start: 36.70,
    end: 39.85,
    spokenHint: "to aasani se aap 100% Success le paoge",
    words: [
      { text: "Achieve", appearAt: 37.10, style: "sans", color: "silver" },
      { text: "100%", appearAt: 37.75, style: "sans-bold", color: "red" },
      { text: "Success.", appearAt: 38.20, style: "serif-italic", color: "white" },
    ],
  },
  {
    id: 14,
    start: 40.70,
    end: 43.30,
    spokenHint: "Kaunsi type ke question aate hain, paper kaisa banta hai",
    words: [
      { text: "Question", appearAt: 40.75, style: "serif-italic", color: "white" },
      { text: "Patterns", appearAt: 41.25, style: "sans-bold", color: "red", lineBreakAfter: true },
      { text: "& Paper Blueprint", appearAt: 42.23, style: "serif-italic", color: "silver" },
    ],
  },
  {
    id: 15,
    start: 43.50,
    end: 45.45,
    spokenHint: "aapka padhai ka routine kaisa hona chahiye",
    words: [
      { text: "Winning", appearAt: 43.55, style: "sans", color: "silver" },
      { text: "Study", appearAt: 44.00, style: "serif-italic", color: "white" },
      { text: "Routine", appearAt: 44.45, style: "serif-italic", color: "red" },
    ],
  },
  {
    id: 16,
    start: 45.65,
    end: 49.10,
    spokenHint: "aur kaunsi cheezein aapko karni hain, kaunsi cheezein nahi karni hain",
    words: [
      { text: "What", appearAt: 45.85, style: "sans", color: "silver" },
      { text: "To Do", appearAt: 46.35, style: "serif-italic", color: "white", lineBreakAfter: true },
      { text: "& What To Avoid", appearAt: 47.50, style: "serif-italic", color: "red" },
    ],
  },
  {
    id: 17,
    start: 49.50,
    end: 52.90,
    spokenHint: "Registration ke liye aapko simply diye gaye number pe YES type karna hai",
    words: [
      { text: "Type", appearAt: 50.20, style: "sans", color: "silver" },
      { text: "\"YES\"", appearAt: 51.15, style: "sans-bold", color: "red" },
      { text: "to Register", appearAt: 51.65, style: "serif-italic", color: "white" },
    ],
  },
  {
    id: 18,
    start: 53.50,
    end: 55.00,
    spokenHint: "Limited seats available",
    words: [
      { text: "Limited", appearAt: 53.53, style: "serif-italic", color: "red" },
      { text: "Seats", appearAt: 53.95, style: "serif-italic", color: "white" },
      { text: "Available.", appearAt: 54.30, style: "sans", color: "silver" },
    ],
  },
];

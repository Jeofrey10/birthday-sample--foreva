/*
  Every customer detail for this page lives here.
  For a new customer: copy this file, change the values, and replace the images.
  {name} and {age} inside any text are filled in automatically.

  Note: WhatsApp does not run JavaScript, so the share preview text in
  index.html (<title>, description and og: tags) must also be updated by hand.
*/
window.CONTENT = {
  name: "Arjun",

  // "maximal" = patterns, glass panels, collage. "editorial" = quiet and flat.
  theme: "maximal",
  age: 21,

  // Midnight in Indian time. Keep the +05:30.
  birthday: "2027-01-04T00:00:00+05:30",
  timeZone: "Asia/Kolkata",

  // Music never starts by itself. Put a licensed MP3 of his favourite song
  // in the audio folder and set src, e.g. "audio/favourite.mp3".
  // With src empty, a built-in music-box "Happy Birthday" plays instead.
  music: {
    label: "His favourite song",
    title: "Happy Birthday, music-box version",
    src: "",
    play: "Play music",
    pause: "Pause music",
    statusPaused: "Tap to play",
    statusPlaying: "Now playing"
  },

  colours: {
    marigold: "#F5A524",
    mulberry: "#4A0E2E",
    rani: "#C81E5B",
    petal: "#F9DDE1",
    jasmine: "#FFFBFC"
  },

  page: {
    title: "{name} turns {age}",
    description: "Your friends made you something. Open it at midnight."
  },

  countdown: {
    lead: "{name} turns {age} in",
    note: "Opens at midnight, {date}, Indian time.",
    dayOne: "day",
    dayMany: "days"
  },

  opening: {
    kicker: "{name} turns",
    button: "Open your surprise",
    hint: "Tap the candle to blow it out",
    hintKeyboard: "or press Enter",
    candleLabel: "Blow out the candle",
    greeting: "Happy birthday, {name}.",
    petalsHint: "Tap anywhere for petals",
    strip: "Happy birthday {name} ✦ {age} today ✦ Make a wish ✦"
  },

  letter: {
    label: "A letter from us",
    paragraphs: [
      "{name},",
      "Twenty-one. You still have Rohan’s charger from first year, and we have stopped asking for it.",
      "You are the one who drives back at 2 a.m. when someone is stuck, who remembers everyone’s chai order, who turned a power cut in Kodaikanal into the best night of the trip.",
      "We don’t say it enough, so here it is in writing: we are lucky to have you. This year, eat the cake first."
    ],
    signoff: "Kabir, Meera, Rohan, Zoya and Dev"
  },

  photos: {
    label: "The evidence",
    open: "Open photo",
    prev: "Previous",
    next: "Next",
    close: "Close",
    items: [
      { src: "images/photo-1.svg", width: 800, height: 1000, alt: "Illustration of Arjun holding up a phone torch on a hill at night", caption: "Kodaikanal, the night the power went out." },
      { src: "images/photo-2.svg", width: 800, height: 800,  alt: "Illustration of Arjun with a spiky haircut outside the hostel", caption: "First-year hostel. The haircut we don’t talk about." },
      { src: "images/photo-3.svg", width: 800, height: 1067, alt: "Illustration of Arjun cheering on the beach at sunrise", caption: "Marina Beach, 6 a.m. Nobody had slept." },
      { src: "images/photo-4.svg", width: 800, height: 1000, alt: "Illustration of Arjun holding a steaming bowl of Maggi", caption: "Your famous Maggi, ten minutes past ready." },
      { src: "images/photo-5.svg", width: 800, height: 1067, alt: "Illustration of Arjun holding a lit diya under Diwali lights", caption: "Diwali on the terrace, 2025." },
      { src: "images/photo-6.svg", width: 1200, height: 800, alt: "Illustration of Arjun in a graduation gown throwing his cap", caption: "Graduation photo, attempt fourteen." }
    ]
  },

  quiz: {
    label: "A quick quiz",
    title: "How well do you know {name}?",
    next: "Next question",
    finish: "See your score",
    retry: "Try again",
    rightTag: "Right answer",
    pickTag: "Your pick",
    questions: [
      {
        question: "What does {name} order at every café?",
        options: ["Filter coffee", "Cold coffee, extra ice", "Masala chai"],
        answer: 1,
        reveal: "Cold coffee, extra ice. Even in December."
      },
      {
        question: "How many alarms does he set for a 9 a.m. class?",
        options: ["One", "Four", "Eleven"],
        answer: 2,
        reveal: "Eleven, five minutes apart. He still runs to class."
      },
      {
        question: "Who does he call first with good news?",
        options: ["His amma", "Rohan", "Nobody. He posts it."],
        answer: 0,
        reveal: "Amma, every time. Then Rohan."
      }
    ],
    // Shown for the highest "min" the score reaches.
    results: [
      { min: 0, text: "Perfect excuse to spend the whole day with him." },
      { min: 1, text: "Ask him the rest over chai this week." },
      { min: 2, text: "Solid friend material." },
      { min: 3, text: "Full marks. You might know him better than he does." }
    ]
  },

  gift: {
    label: "One more thing",
    title: "Scratch to open your gift",
    hint: "Scratch with your finger or mouse, or",
    reveal: "Reveal it",
    cover: "Scratch here",
    revealed: "Your gift is revealed.",
    message: "Dinner at Kodai, Saturday 9 January. Pack a jacket. We booked the place with the fireplace.",
    from: "All five of us"
  },

  wishes: {
    label: "Wish wall",
    title: "Leave {name} a wish",
    nameLabel: "Your name",
    wishLabel: "Your wish",
    colourLabel: "Note colour",
    colours: [
      { value: "marigold", label: "Marigold" },
      { value: "petal", label: "Petal" },
      { value: "rani", label: "Rani" },
      { value: "glass", label: "Glass" }
    ],
    submit: "Add your wish",
    maxLength: 200,
    thanks: "Thank you. Your wish is on the wall.",
    savedHereOnly: "Your wish is on the wall, but this browser could not save it.",
    storageKey: "foreva-birthday-arjun-wishes",
    samples: [
      { name: "Meera", text: "Twenty-one looks good on you. Dinner is on me, as long as you don’t pick the place." },
      { name: "Kabir", text: "To many more 2 a.m. drives. Keep the charger, it’s yours now." },
      { name: "Zoya", text: "Happy birthday to the only person who laughs at my jokes before I finish them." },
      { name: "Dev", text: "May your Wi-Fi be fast and your exams be easy. Love you, da." },
      { name: "Ananya", text: "Thank you for every voice note at midnight. Have the best year yet." }
    ]
  },

  ending: {
    line: "Make it a good one, {name}.",
    badge: "Happy birthday · {name} · {age} · ",
    marquee: "{name}",
    replay: "Light the candle again"
  },

  footer: "Made by Foreva"
};

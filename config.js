/* Edit questions, scoring categories, verdicts, tips and copy here. */
window.QUIZ_CONFIG = {
  siteName: "I go pass?",
  siteUrl: "https://uglydev-k2.github.io/i-go-pass/",
  reactionMs: 950,

  /* Short reaction shown after each answer, by points earned (0–3). */
  reactions: {
    3: ["Ah, scholar! 📚", "Lecturer go like you. ✅", "Chale, you dey serious. 💪"],
    2: ["Not bad, not bad. 👌", "Small small, we dey go. 🚶", "We fit work with this. 📝"],
    1: ["Hmm. We go see. 👀", "Ei. Okay oo. 😬", "The thing dey shake small. 🫨"],
    0: ["Chale… 😭", "My brother, run. 🏃", "Ah! Wo ho te sɛn? 💀"]
  },

  bubbles: [
    "“I go read am for night…”",
    "“Lecturer no go set that one.”",
    "“Dem dey curve am, relax.”",
    "Past questions has entered the chat. 📄",
    "“I go just understand am for exam hall.”",
    "“Slide 1 to 47 no be plenty.”"
  ],

  /* Each answer earns 0–3 preparation points. Higher = better prepared. */
  questions: [
    {
      topic: "Attendance register",
      text: "How has your attendance for this course been?",
      answers: [
        { text: "I no dey miss. Front row energy.", score: 3 },
        { text: "I go most times. Small dodge here and there.", score: 2 },
        { text: "I show face when I remember the course exist.", score: 1 },
        { text: "Lecturer no know my face. I no know their own too.", score: 0 }
      ]
    },
    {
      topic: "Quizzes & mid-sem",
      text: "How did your quizzes and mid-sem go?",
      answers: [
        { text: "I scored well. Continuous assessment dey my back.", score: 3 },
        { text: "Average. Not shame, not pride.", score: 2 },
        { text: "I scored small. Make we no talk am.", score: 1 },
        { text: "I no write am. Or I forget say I write am.", score: 0 }
      ]
    },
    {
      topic: "Assignments",
      text: "What about assignments and presentations?",
      answers: [
        { text: "All submitted, on time, with my own hand.", score: 3 },
        { text: "Submitted most of them. One late one dey somewhere.", score: 2 },
        { text: "Group work carry me. I put my name.", score: 1 },
        { text: "Which assignment? Dem give assignment?", score: 0 }
      ]
    },
    {
      topic: "Slides & notes",
      text: "How far have you gone with the slides and notes?",
      answers: [
        { text: "Read all of them, some twice. I get my own summary.", score: 3 },
        { text: "Covered most. A few topics dey vex me.", score: 2 },
        { text: "I open the first slide then sleep catch me.", score: 1 },
        { text: "Slides? Dem dey post am for WhatsApp group?", score: 0 }
      ]
    },
    {
      topic: "Past questions",
      text: "What is your relationship with past questions?",
      answers: [
        { text: "Solved several years. I fit predict the lecturer.", score: 3 },
        { text: "I solved one or two years.", score: 2 },
        { text: "I downloaded am. That counts, abi?", score: 1 },
        { text: "Dem get past questions for this course?", score: 0 }
      ]
    },
    {
      topic: "Study plan",
      text: "How are you actually studying for this paper?",
      answers: [
        { text: "I get timetable and I dey follow am.", score: 3 },
        { text: "Study group or a bright friend dey explain give me.", score: 2 },
        { text: "Night-before marathon. Kenkey and prayer.", score: 1 },
        { text: "Pure vibes. I go understand am for exam hall.", score: 0 }
      ]
    },
    {
      topic: "Countdown",
      text: "How many days left before the paper?",
      answers: [
        { text: "More than a week. Time dey.", score: 3 },
        { text: "Three to seven days. Things dey get hot.", score: 2 },
        { text: "One or two days. Panic don start.", score: 1 },
        { text: "Na tomorrow. Or today. 😭", score: 0 }
      ]
    },
    {
      topic: "Sleep & body",
      text: "How has your sleep been this week?",
      answers: [
        { text: "Proper sleep. Brain fresh like new phone.", score: 3 },
        { text: "Okay-ish. Five, six hours.", score: 2 },
        { text: "I dey sleep for lecture hall pass my bed.", score: 1 },
        { text: "Sleep? I forget wetin be sleep.", score: 0 }
      ]
    }
  ],

  /* Category strength = category points / category max × 100. */
  categories: [
    {
      id: "groundwork",
      name: "Groundwork",
      description: "Attendance, quizzes and assignments: the marks you carry into the hall.",
      questionIndices: [0, 1, 2],
      tip: "Check your continuous assessment marks now. Ask the course rep about any missing quiz or assignment and submit whatever you still can."
    },
    {
      id: "preparation",
      name: "Preparation",
      description: "Slides, past questions and how you are studying.",
      questionIndices: [3, 4, 5],
      tip: "Get two years of past questions and solve them timed tonight. Mark the topics that repeat and read those slides first."
    },
    {
      id: "readiness",
      name: "Exam-day readiness",
      description: "Time left and how rested your brain is.",
      questionIndices: [6, 7],
      tip: "Protect your sleep the night before. A rested brain recalls more than an extra 3am hour of reading."
    }
  ],

  /* Verdict chosen by Pass Meter percent (minPercent, highest first). */
  verdicts: [
    {
      minPercent: 85,
      name: "You go pass, chale.",
      grade: "A",
      remark: "Excellent! Keep it up.",
      emoji: "🎓",
      roast: "Lecturer go remember your face for good reason. Go and rest.",
      reflection: "Your groundwork and preparation are strong. The main risk now is overconfidence or burning out at the end.",
      nextStep: "Do one timed past-question paper to confirm, then sleep well."
    },
    {
      minPercent: 65,
      name: "You go pass, but no relax.",
      grade: "B",
      remark: "Good. Work harder.",
      emoji: "📚",
      roast: "You dey the road, but the road still long small. No start celebrate.",
      reflection: "You have a solid base with a few gaps. Closing them could be the difference between passing and passing well.",
      nextStep: "Pick your weakest topic and give it one focused session today."
    },
    {
      minPercent: 45,
      name: "E dey your hand.",
      grade: "C",
      remark: "Fair. Sit up!",
      emoji: "🪙",
      roast: "Coin dey for air. Wetin you do from now go decide which side e land.",
      reflection: "It could go either way. You still have room to move the needle if you start now.",
      nextStep: "Stop scrolling. Open the past questions and the slides that match them."
    },
    {
      minPercent: 25,
      name: "Start dey pray.",
      grade: "D",
      remark: "Poor. See me.",
      emoji: "🙏",
      roast: "Prayer good, but God no dey write exam for anybody. Pick book.",
      reflection: "Things look shaky, but an honest plan for the days left can still save the paper.",
      nextStep: "Find a bright friend or study group today and ask them to take you through the key topics."
    },
    {
      minPercent: 0,
      name: "Prepare for resit.",
      grade: "F",
      remark: "Very poor. See me in the staff room.",
      emoji: "💀",
      roast: "The course no be trailer you watch once. Resit form dey wait you.",
      reflection: "This is a rough reading, not a final grade. Even now, focused hours on the most likely topics can change things.",
      nextStep: "Tonight: one past-question paper, the topics it covers, then sleep. Small progress beats panic."
    }
  ],

  /* Extra note when the paper is today or tomorrow and sleep is poor. */
  crunchNote: "Your paper is very close and you are low on sleep. Short, focused review plus real rest will do more for you than an all-nighter.",

  cardLines: [
    "Past questions no dey lie.",
    "Attendance na free marks.",
    "Slide 1 no be the whole course.",
    "Read small, pass big.",
    "Exam hall no dey give inspiration."
  ],

  disclaimer: "This site no be your lecturer or the exams office. It is a vibe check, not a grade prediction. If you fail, no come find us. 😅"
};

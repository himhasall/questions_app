import type { Level, Question } from '../types'

const questions: Question[] = [
  // CASUAL
  { id: 'c01', level: 'casual', text: "What's a skill you have that would genuinely surprise me?" },
  { id: 'c02', level: 'casual', text: "What's the most spontaneous thing you've ever done?" },
  { id: 'c03', level: 'casual', text: "What's your go-to comfort food and what's the story behind it?" },
  { id: 'c04', level: 'casual', text: "If you could only listen to one album for the rest of your life, what would it be?" },
  { id: 'c05', level: 'casual', text: "What's something you've changed your mind about in the last year?" },
  { id: 'c06', level: 'casual', text: "What does your perfect Sunday look like?" },
  { id: 'c07', level: 'casual', text: "What's a movie or show you've watched more than three times?" },
  { id: 'c08', level: 'casual', text: "What's the best piece of advice you've ever received?" },
  { id: 'c09', level: 'casual', text: "What hobby have you always wanted to pick up but never have?" },
  { id: 'c10', level: 'casual', text: "What's your most unpopular opinion about something totally harmless?" },

  // CATCHING FEELINGS
  { id: 'f01', level: 'catching-feelings', text: "What's one thing you assumed about me that turned out to be wrong?" },
  { id: 'f02', level: 'catching-feelings', text: "When do you feel most like yourself?" },
  { id: 'f03', level: 'catching-feelings', text: "What's something you've never told anyone on a first few dates but want to?" },
  { id: 'f04', level: 'catching-feelings', text: "What does feeling safe with someone look like to you?" },
  { id: 'f05', level: 'catching-feelings', text: "What's something small that someone did that made you feel really seen?" },
  { id: 'f06', level: 'catching-feelings', text: "What's a version of yourself you've outgrown that you're still a little nostalgic for?" },
  { id: 'f07', level: 'catching-feelings', text: "What's something you need more of in your life right now?" },
  { id: 'f08', level: 'catching-feelings', text: "What's the difference between how people see you and how you actually are?" },
  { id: 'f09', level: 'catching-feelings', text: "What's something you've been wanting to say out loud but haven't found the right moment?" },
  { id: 'f10', level: 'catching-feelings', text: "What's the kindest thing anyone has ever done for you, no big occasion, just because?" },

  // EXPOSED
  { id: 'e01', level: 'exposed', text: "What's something you want but are embarrassed to admit you want?" },
  { id: 'e02', level: 'exposed', text: "What's a fear you have about this — us, whatever this is?" },
  { id: 'e03', level: 'exposed', text: "When was the last time you cried and what was it about?" },
  { id: 'e04', level: 'exposed', text: "What's something about yourself you're still trying to figure out?" },
  { id: 'e05', level: 'exposed', text: "What's the most honest thing you could say about what you're looking for right now?" },
  { id: 'e06', level: 'exposed', text: "What's a pattern in your past relationships you've had to consciously unlearn?" },
  { id: 'e07', level: 'exposed', text: "What do you find hardest to ask for even when you need it?" },
  { id: 'e08', level: 'exposed', text: "What's something you hope I never find out about you? (You don't have to answer — the hesitation is the answer.)" },
  { id: 'e09', level: 'exposed', text: "What does love actually feel like for you — not the idea of it, the lived experience?" },
  { id: 'e10', level: 'exposed', text: "What are you most scared of when it comes to letting someone in?" },
]

export function getQuestionsByLevel(level: Level): Question[] {
  return questions.filter((q) => q.level === level)
}

export default questions

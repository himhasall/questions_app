import EmojiBackground from '../components/EmojiBackground'
import LevelCard from '../components/LevelCard'
import { LANDING_EMOJI_SET } from '../lib/levelConfig'

export default function Landing() {
  return (
    <div className="relative min-h-full bg-bg-app flex flex-col overflow-y-auto">
      <EmojiBackground emojiSet={LANDING_EMOJI_SET} seed="landing" />

      <div className="relative z-10 flex flex-col flex-1 px-5 pt-12 pb-8 max-w-md mx-auto w-full">
        {/* Hero */}
        <header className="text-center mb-8">
          <h1 className="font-fredoka font-bold text-[44px] leading-tight text-text-on-dark">
            between us
          </h1>
          <p className="font-nunito text-[15px] text-text-muted mt-1">
            questions for people who like each other
          </p>
        </header>

        {/* Level cards */}
        <nav aria-label="Choose a level" className="flex flex-col gap-4">
          <LevelCard level="casual" />
          <LevelCard level="catching-feelings" />
          <LevelCard level="exposed" />
        </nav>
      </div>
    </div>
  )
}

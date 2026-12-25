import { WandSparkles } from "lucide-react";

export default function WelcomeScreen() {
  return <div className="mb-8 text-center">
    <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-600"><WandSparkles size={21} /></div>
    <h1 className="text-[clamp(25px,3vw,34px)] font-semibold tracking-[-0.04em] text-slate-900">What will you discover today?</h1>
    <p className="mx-auto mt-2 max-w-lg text-[13px] leading-5 text-slate-500">Your personal AI research partner, explore insights, analyze data,<br className="hidden sm:block" /> and uncover knowledge faster than ever.</p>
  </div>;
}

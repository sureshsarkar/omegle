import { useEffect } from 'react';
import { MousePointerClick, Shuffle, MessagesSquare, Video, Camera, Languages, Flag, Gauge, Lock, EyeOff, UserX, Timer, ShieldAlert, Sparkles } from 'lucide-react';
import StartChatButtons from '../components/StartChatButtons';
import OnlineBadge from '../components/OnlineBadge';
import { useT } from '../context/useAppStore';
import { useSEO } from '../hooks/useSEO';
import { isStandalone } from '../hooks/useInstall';
import InstallButton from '../components/InstallButton';
import { connectPresence } from '../services/chatController';

const steps = [
  { icon: MousePointerClick, title: 'Click start', text: 'No account, no email, no phone number. Allow your camera and you are in.' },
  { icon: Shuffle, title: 'Get matched', text: 'Our server instantly pairs you with another online stranger — never yourself, never someone already in a call.' },
  { icon: MessagesSquare, title: 'Talk & chat', text: 'Live HD video, audio and text chat. Not feeling it? Hit Next and meet someone new.' },
];

const features = [
  { icon: Video, title: 'Real peer-to-peer video', text: 'WebRTC connects you directly to your partner for low-latency video and audio.' },
  { icon: Camera, title: 'Full camera controls', text: 'Mute, camera off, front/back camera switching on mobile and fullscreen.' },
  { icon: MessagesSquare, title: 'Live text chat', text: 'Instant messages with timestamps, delivery ticks and emoji — cleared on every new match.' },
  { icon: Languages, title: 'Language matching', text: 'Prefer to talk in your own language? Choose one and we will pair you accordingly.' },
  { icon: Gauge, title: 'Connection quality', text: 'A live indicator shows your call health, with automatic ICE reconnection.' },
  { icon: Sparkles, title: 'Light & dark themes', text: 'A premium, responsive interface that looks great on any device.' },
];

const safety = [
  { icon: EyeOff, title: 'Anonymous by design', text: 'Random guest IDs only. We never ask for or expose personal information.' },
  { icon: Lock, title: 'Nothing is recorded', text: 'Video and audio flow peer-to-peer. Chats are temporary and vanish when you skip.' },
  { icon: Flag, title: 'Report & block', text: 'Report abuse in one click. Reported users are blocked from re-matching with you.' },
  { icon: Timer, title: 'Rate limits & anti-spam', text: 'Connection and message limits keep bots and spammers out.' },
  { icon: UserX, title: 'Auto cleanup', text: 'Guest sessions are deleted automatically after disconnect or expiry.' },
  { icon: ShieldAlert, title: '18+ only', text: 'You must be an adult. Illegal or explicit content results in a ban.' },
];

function Section({ id, eyebrow, title, children }) {
  return (
    <section id={id} className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-brand-400">{eyebrow}</p>
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function CardGrid({ items }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ icon: Icon, title, text }, i) => (
        <div key={title} className="card group p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/50" style={{ animationDelay: `${i * 60}ms` }}>
          <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand/20 to-accent/20 text-brand-400 transition group-hover:scale-110">
            <Icon size={22} />
          </span>
          <h3 className="mb-1.5 text-lg font-bold">{title}</h3>
          <p className="text-sm leading-relaxed text-muted">{text}</p>
        </div>
      ))}
    </div>
  );
}

const faqs = [
  ['Is Omegle free, and do I need to sign up?', 'Omegle is free. There is no registration, login, email or phone verification. You get a temporary guest ID automatically and can start chatting immediately.'],
  ['How does random video chat work?', 'Click Start Video Chat and allow your camera. Our server pairs you with another online user and connects you directly with WebRTC. Press Next to meet someone new at any time.'],
  ['Are my video and chats recorded?', 'No. Video and audio go peer-to-peer between users and are never recorded or stored. Text chats are temporary and are cleared when you move to another person.'],
  ['How do I stay safe talking to strangers?', 'Never share personal information. You can report or block anyone in one click, and reported users are never matched with you again. You must be 18 or older to use Omegle.'],
  ['Can I use Omegle on my phone?', 'Yes. Omegle works in modern mobile browsers, with front and back camera switching and a chat panel designed for small screens.'],
];

export default function Home() {
  const t = useT();
  useSEO({
    description: 'Free random video chat with strangers worldwide. No sign-up, no login. Start a live video or text chat and skip to the next person anytime.',
  });
  const standalone = isStandalone();
  useEffect(() => { connectPresence(); }, []);

  return (
    <>
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 top-10 h-96 w-96 animate-float rounded-full bg-brand/30 blur-[110px]" />
          <div className="absolute -right-16 top-40 h-[26rem] w-[26rem] animate-float rounded-full bg-accent/25 blur-[120px]" style={{ animationDelay: '-4s' }} />
          <div className="absolute inset-0 bg-[radial-gradient(rgb(var(--line))_1px,transparent_1px)] [background-size:28px_28px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
        </div>

        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 pb-24 pt-16 text-center sm:px-6 sm:pt-24">
          <OnlineBadge className="mb-8 animate-fadeUp" />
          <h1 className="animate-fadeUp text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            {t('heroTitle1')} <span className="text-gradient">{t('heroTitle2')}</span>
          </h1>
          <p className="mt-6 max-w-2xl animate-fadeUp text-base text-muted sm:text-lg" style={{ animationDelay: '100ms' }}>
            {t('heroSub')}
          </p>
          <div className="mt-10 animate-fadeUp" style={{ animationDelay: '200ms' }}>
            <StartChatButtons />
          </div>
          <div className="mt-4 w-full max-w-xs sm:hidden"><InstallButton /></div>
          <p className="mt-5 flex items-center gap-2 text-xs text-muted">
            <ShieldAlert size={14} /> 18+ only · No login · Not recorded
          </p>
        </div>
      </div>

      {/* Marketing/SEO content is hidden inside the installed app, which should feel like a native app */}
      {!standalone && (<>
      <Section id="how" eyebrow="How it works" title="Three clicks to a new conversation">
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="card relative p-7">
              <span className="absolute right-6 top-5 text-5xl font-black text-line">{i + 1}</span>
              <span className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent text-white shadow-glow">
                <Icon size={26} />
              </span>
              <h3 className="mb-2 text-xl font-bold">{title}</h3>
              <p className="text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="features" eyebrow="Features" title="Everything you need, nothing you don’t">
        <CardGrid items={features} />
      </Section>

      <Section id="safety" eyebrow="Safety & privacy" title="Built to keep you safe">
        <CardGrid items={safety} />
        <div className="card mx-auto mt-10 max-w-3xl border-amber-500/30 bg-amber-500/5 p-5 text-center text-sm text-muted">
          <b className="text-ink">Safety warning:</b> you are talking to strangers. Never share your full name, location, passwords or money. If anything makes you uncomfortable, press <b className="text-ink">Report</b> or <b className="text-ink">Next</b>.
        </div>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Frequently asked questions">
        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="card group p-5 open:border-brand/50">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                <h3 className="text-base">{q}</h3>
                <span className="text-brand-400 transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] border border-line bg-gradient-to-br from-brand/20 via-surface to-accent/20 p-10 text-center sm:p-16">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Ready to meet someone new?</h2>
          <p className="mx-auto mt-3 max-w-lg text-muted">It takes one click. No sign-up required.</p>
          <div className="mt-8 flex justify-center"><StartChatButtons /></div>
        </div>
      </section>
      </>)}
    </>
  );
}

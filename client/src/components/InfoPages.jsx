import { Link } from "react-router-dom"
import Icon from "./Icon"

const EMAIL = "blaze.tanishq@gmail.com"

const row = "flex items-center gap-3 px-3 py-3"

const RowContent = ({ icon, title, text }) => (
    <>
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-soft text-brand">
            <Icon name={icon} size={18} />
        </span>
        <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-ink">{title}</span>
            <span className="block truncate text-xs text-faint">{text}</span>
        </span>
    </>
)

const LinkRow = ({ href, ...content }) => (
    <a href={href} target="_blank" rel="noreferrer" className={`${row} transition-colors hover:bg-soft`}>
        <RowContent {...content} />
        <span className="rotate-180 text-faint">
            <Icon name="back" size={16} />
        </span>
    </a>
)

const Page = ({ icon, title, intro, children }) => (
    <section className="mx-auto w-[min(420px,calc(100%-32px))] pt-4 pb-12">
        <Link to="/" className="inline-flex items-center gap-1.5 rounded-full py-2 pr-3.5 pl-2 text-sm text-muted transition-colors hover:bg-soft hover:text-brand">
            <Icon name="back" size={16} /> Back to notes
        </Link>

        <div>
            <div className="mx-auto mt-4 grid size-24 place-items-center rounded-full bg-soft text-brand ring-4 ring-soft/60">
                <Icon name={icon} size={38} />
            </div>
            <h1 className="mt-4 text-center text-lg font-semibold text-ink">{title}</h1>
            <p className="mt-1 text-center text-sm text-faint">{intro}</p>
            <div className="mt-7 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
                {children}
            </div>
        </div>
    </section>
)

const skills = [
    { title: "Frontend", text: "React, Vite, Tailwind CSS" },
    { title: "Backend", text: "Node.js, Express, MongoDB" },
    { title: "Services", text: "Gemini AI, ImageKit, Brevo" }
]

export const AboutPage = () => (
    <Page icon="edit" title="Tanishq Shrivastava" intro="Software developer and creator of noteflow.">
        <p className="px-4 py-3 text-sm text-muted">I build full-stack web apps with clean design and simple code.</p>

        {skills.map(({ title, text }) => (
            <div key={title} className="px-4 py-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">{title}</h2>
                <p className="mt-0.5 text-sm font-medium text-ink">{text}</p>
            </div>
        ))}
    </Page>
)

export const ContactPage = () => (
    <Page icon="link" title="Contact us" intro="Found a bug or have an idea? Tell us.">
        <LinkRow href="https://github.com/sdtanishq" icon="link" title="GitHub" text="github.com/sdtanishq" />
        <LinkRow href="https://www.linkedin.com/in/sdtanishq/" icon="link" title="LinkedIn" text="linkedin.com/in/sdtanishq" />
        {EMAIL && <LinkRow href={`mailto:${EMAIL}`} icon="link" title="Email" text={EMAIL} />}
    </Page>
)
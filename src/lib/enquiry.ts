/**
 * What an enquiry can be about: the choices in the contact form, and what the
 * buttons elsewhere open it on. One list, so a button can't ask for a choice
 * the form doesn't have.
 *
 * Labels name what the buyer wants, not the stack that delivers it: "MERN
 * application / Node.js backend" asks a business owner to self-diagnose in a
 * vocabulary they don't have. The label is also the subject of the enquiry
 * email. "Not sure yet" is deliberate: it's the true answer for many first
 * enquiries, and removes the reason to abandon the form.
 *
 * `prompt` is the hint in the details box, so someone who clicked "Get a free
 * speed check" is asked for a website address and not for project goals.
 */
export const ENQUIRIES = {
  website: {
    label: "New website",
    prompt: "Tell me about your project, goals, and requirements...",
  },
  webApp: {
    label: "Web app or custom system",
    prompt: "Who will use it, and what do they need to do?",
  },
  improve: {
    label: "Fix or improve an existing site",
    prompt: "Your website address, and what's wrong or what you'd like to change",
  },
  maintenance: {
    label: "Ongoing maintenance",
    prompt: "Your website address, and which plan you're interested in",
  },
  check: {
    label: "Free website check",
    prompt: "Your website address, and anything that's bothering you about it",
  },
  quote: {
    label: "Second opinion on a quote",
    prompt: "Paste the quote here, with a line on what you asked for",
  },
  call: {
    label: "Free 30-minute call",
    prompt: "What you'd like to talk about, your city, and times that suit you",
  },
  unsure: {
    label: "Not sure yet",
    prompt: "What are you trying to achieve?",
  },
};

export type Enquiry = keyof typeof ENQUIRIES;

/** What the form opens on for each package, by its id in SERVICE_PACKAGES. */
export const PACKAGE_ENQUIRY: Record<string, Enquiry> = {
  landing: "website",
  webapp: "webApp",
  retainer: "maintenance",
};

/**
 * State for a link to the contact page:
 * `<Link to="/contact" state={contactAbout("check")}>`.
 *
 * Router state rather than "/contact?about=check", so every link on the site
 * still points at the one canonical URL. Opened in a new tab the form starts on
 * its first choice, as it does for a plain link.
 */
export const contactAbout = (enquiry?: Enquiry) => ({ enquiry });

/** The choice a link asked for, if any. History state is untyped, so check it. */
export const requestedEnquiry = (state: unknown): Enquiry | undefined => {
  const asked = (state as { enquiry?: unknown } | null)?.enquiry;
  return (Object.keys(ENQUIRIES) as Enquiry[]).find((key) => key === asked);
};

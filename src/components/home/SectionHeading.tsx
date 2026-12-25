import { ArrowRight } from "lucide-react";
import { Link, type LinkProps } from "react-router-dom";
import { ARROW_LINK, HEADING, LABEL } from "./styles";

interface SectionHeadingProps {
  label: string;
  title: string;
  /** Sits opposite the heading, and under it on a phone. */
  link: { text: string } & Pick<LinkProps, "to" | "state">;
}

export const SectionHeading = ({ label, title, link: { text, ...link } }: SectionHeadingProps) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-1 md:mb-8">
    <div>
      <p className={`${LABEL} text-primary`}>{label}</p>
      <h2 className={HEADING}>{title}</h2>
    </div>
    <Link {...link} className={ARROW_LINK}>
      {text}
      <ArrowRight aria-hidden="true" />
    </Link>
  </div>
);

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
};

export function SectionHeading({
  title,
  description,
  align = "left",
  as = "h2",
}: SectionHeadingProps) {
  const HeadingTag = as;
  const headingClass =
    as === "h1"
      ? "mt-2 text-[clamp(2.25rem,4vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#1f1b17]"
      : "mt-2 text-3xl font-normal leading-[1.15] tracking-[-0.01em] text-[#1f1b17] md:text-4xl";

  return (
    <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <HeadingTag className={headingClass}>
        {title}
      </HeadingTag>
      {description ? (
        <p className="mt-4 text-base leading-[1.65] text-stone-700">
          {description}
        </p>
      ) : null}
    </div>
  );
}

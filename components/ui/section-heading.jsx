import { cn } from "@/lib/utils";

const alignmentStyles = {
  left: "items-start text-left",
  center: "items-center text-center",
  right: "items-end text-right",
};

const allowedHeadingLevels = new Set(["h1", "h2", "h3", "h4"]);

function renderTitle(title, focusClassName) {
  if (typeof title !== "string") return title;

  const parts = title.split(/(\{\{.*?\}\})/g).filter(Boolean);

  return parts.map((part, index) => {
    const isFocusText = part.startsWith("{{") && part.endsWith("}}");

    if (!isFocusText) return part;

    return (
      <span key={`${part}-${index}`} className={focusClassName}>
        {part.slice(2, -2)}
      </span>
    );
  });
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  icon: Icon,
  align = "left",
  margin = "",
  className,
  titleClassName,
  focusClassName = "text-primary italic",
  descriptionClassName,
  eyebrowClassName,
  as,
  headingLevel,
  theme = "light",
}) {
  const requestedHeading = as || headingLevel || "h2";
  const Heading = allowedHeadingLevels.has(requestedHeading) ? requestedHeading : "h2";
  const isDark = theme === "dark";

  return (
    <div
      className={cn(
        "flex flex-col",
        alignmentStyles[align] || alignmentStyles.left,
        margin,
        className,
      )}
    >
      {eyebrow ? (
        <div
          className={cn(
            "inline-flex w-fit font-highlight items-center gap-2 border-l-2 pl-3 text-[14px] tracking-wider",
            isDark
              ? "border-emerald-300 text-emerald-300"
              : "border-primary text-primary",
            eyebrowClassName,
          )}
        >
          {Icon ? <Icon className="h-3.5 w-3.5" aria-hidden="true" /> : null}
          {eyebrow}
        </div>
      ) : null}

      <Heading
        className={cn(
          "mt-4 font-heading text-[clamp(2.25rem,4.2vw,3.6rem)] font-normal leading-[1.04] tracking-[-0.015em]",
          isDark ? "text-white" : "text-slate-950",
          titleClassName,
        )}
      >
        {renderTitle(title, focusClassName)}
      </Heading>

      {description ? (
        <p
          className={cn(
            "mt-4 max-w-2xl text-base leading-relaxed",
            isDark ? "text-slate-300" : "text-slate-600",
            descriptionClassName,
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

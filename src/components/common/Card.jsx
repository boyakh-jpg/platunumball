export default function Card({ children, className = "", as: Tag = "section", ...props }) {
  const classes = className.split(/\s+/);
  const categoryClass = classes.includes("section-card") ? "ui-design-category-surface" : "";
  const surfaceClass = ["card", "ui-card", "ui-design-surface", "ui-design-info-surface", categoryClass, className].filter(Boolean).join(" ");

  // Keep the native legend inside the padding, away from the painted border.
  if (Tag === "fieldset" && classes.includes("workflow-fieldset")) {
    return (
      <div className={surfaceClass}>
        <fieldset {...props}>{children}</fieldset>
      </div>
    );
  }

  return <Tag {...props} className={surfaceClass}>{children}</Tag>;
}

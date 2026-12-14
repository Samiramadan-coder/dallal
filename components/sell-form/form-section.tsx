import { cardClass } from "@/components/account/profile/styles";

// One titled card of the sell request form
export default function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cardClass}>
      <h2 className="text-lg font-bold text-foreground ltr:font-playfair">{title}</h2>
      {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

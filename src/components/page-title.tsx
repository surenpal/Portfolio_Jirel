export function PageTitle({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="shell pt-10 pb-10 md:pt-16 md:pb-14">
      <h1 className="text-title">{title}</h1>
      {lead && <p className="mt-4 max-w-[42rem] text-lg text-muted">{lead}</p>}
    </div>
  );
}

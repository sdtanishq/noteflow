import Icon from "../components/Icon"

const StatsCard = ({ notes }) => {

    const stats = [
        { label: "Total Notes", icon: "file", count: notes.length },
        { label: "Image Notes", icon: "image", count: notes.filter(n => n.type === "Image").length },
        { label: "Text Notes", icon: "text", count: notes.filter(n => n.type === "Text").length }
    ];

    return (
        <div className="hidden basis-full grid-cols-1 gap-2.5 rounded-[14px] border border-line bg-card/90 p-2 shadow-[0_3px_15px_rgba(83,106,141,0.04)] sm:grid sm:grid-cols-3 sm:gap-3 xl:basis-0 xl:grow-[1.38]">
            {stats.map(({ label, icon, count }) => (
                <div key={label} className="flex min-h-15 items-center gap-3.25 rounded-[11px] border border-soft-line bg-soft p-2 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(126,7,7,0.10)]">
                    <span className="grid size-10.5 shrink-0 place-items-center rounded-full bg-tint text-brand">
                        <Icon name={icon} />
                    </span>
                    <p className="m-0 text-[13px] font-medium leading-tight text-muted">
                        {label}
                        <b className="mt-0.5 block text-xl font-bold text-ink">{count}</b>
                    </p>
                </div>
            ))}
        </div>
    )
}

export default StatsCard
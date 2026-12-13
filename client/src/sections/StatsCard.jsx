import Icon from "../components/Icon"

const StatsCard = ({ notes }) => {
    return (
        <div className="hidden basis-full grid-cols-1 gap-2.5 rounded-[14px] border border-[#e8eff6] bg-white/90 p-2 shadow-[0_3px_15px_rgba(83,106,141,0.04)] sm:grid sm:grid-cols-3 sm:gap-3 xl:basis-0 xl:grow-[1.38]">

            {/* Total Notes */}
            <div className="flex min-h-15 items-center gap-3.25 rounded-[11px] border border-[#f3dcdc] bg-[#fbf1f1] p-2 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(126,7,7,0.10)]">

                <span className="grid size-10.5 shrink-0 place-items-center rounded-full bg-[#f5d5d5] text-[#7e0707]">
                    <Icon name="file" />
                </span>
                <p className="m-0 text-[13px] font-medium leading-tight text-[#687796]">
                    Total Notes
                    <b className="mt-0.5 block text-xl font-bold text-[#111633]">
                        {notes.length}
                    </b>
                </p>

            </div>

            {/* Image Notes */}
            <div className="flex min-h-15 items-center gap-3.25 rounded-[11px] border border-[#f3dcdc] bg-[#fbf1f1] p-2 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(126,7,7,0.10)]">

                <span className="grid size-10.5 shrink-0 place-items-center rounded-full bg-[#f5d5d5] text-[#7e0707]">
                    <Icon name="image" />
                </span>
                <p className="m-0 text-[13px] font-medium leading-tight text-[#687796]">
                    Image Notes
                    <b className="mt-0.5 block text-xl font-bold text-[#111633]">
                        {notes.filter(n => n.type === "Image").length}
                    </b>
                </p>

            </div>

            {/* Text Notes */}
            <div className="flex min-h-15 items-center gap-3.25 rounded-[11px] border border-[#f3dcdc] bg-[#fbf1f1] p-2 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(126,7,7,0.10)]">

                <span className="grid size-10.5 shrink-0 place-items-center rounded-full bg-[#f5d5d5] text-[#7e0707]">
                    <Icon name="text" />
                </span>
                <p className="m-0 text-[13px] font-medium leading-tight text-[#687796]">
                    Text Notes
                    <b className="mt-0.5 block text-xl font-bold text-[#111633]">
                        {notes.filter(n => n.type === "Text").length}
                    </b>
                </p>

            </div>

        </div>
    )
}

export default StatsCard
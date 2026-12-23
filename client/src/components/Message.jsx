// One message box for every error and notice in the app
const Message = ({ error, notice, className = "" }) => {
    const text = error || notice;
    if (!text) return null;

    const color = error
        ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400"
        : "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400";

    return (
        <p role={error ? "alert" : "status"} className={`rounded-[10px] border px-3 py-2.5 text-center text-sm ${color} ${className}`}>
            {text}
        </p>
    )
}

export default Message
const Icon = ({ name, size = 20 }) => {

    const paths = {
        plusCircle: (
            <>
                <circle cx="12" cy="12" r="10.5" strokeWidth="1.6" />
                <path d="M12 7.5v9M7.5 12h9" strokeWidth="1.6" strokeLinecap="round" />
            </>
        ),
        moon: <><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></>,
        plus: <path d="M12 5v14M5 12h14" />,
        spark: <><path d="m12 2 1.25 4.75L18 8l-4.75 1.25L12 14l-1.25-4.75L6 8l4.75-1.25zM19 15l.65 2.35L22 18l-2.35.65L19 21l-.65-2.35L16 18l2.35-.65zM5 13l.65 2.35L8 16l-2.35.65L5 19l-.65-2.35L2 16l2.35-.65z" /></>,
        image: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="8.5" cy="9" r="1.5" /><path d="m4 17 4.5-4.5a2 2 0 0 1 2.8 0L15 16l1.2-1.2a2 2 0 0 1 2.8 0l2 2" /></>,
        file: <><path d="M6 2.8h7.5L18.5 8v13.2H6z" /><path d="M13.5 2.8V8h5M9 12h6M9 16h6" /></>,
        text: <><path d="M5 5h14M12 5v14M8.5 19h7" /></>,
        x: <path d="m7 7 10 10M17 7 7 17" />,
        check: <path d="m5 12 4.5 4.5L19 7" />,
        search: <><circle cx="11" cy="11" r="7.5" /><path d="m20 20-3.7-3.7" /></>,
    }

    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export default Icon
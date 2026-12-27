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
        edit: <><path d="M13.5 6.5 17.5 10.5M4 20l4.5-1 10-10a2.8 2.8 0 0 0-4-4l-10 10z" /><path d="m13 6 4 4" /></>,
        share: <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5" /></>,
        trash: <><path d="M4 7h16M9 7V4h6v3M6.5 7l1 14h9l1-14M10 11v6M14 11v6" /></>,
        back: <path d="m15 18-6-6 6-6" />,
        logout: <path d="M9 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H9M16 8l4 4-4 4M20 12H9" />,
        link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
        copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" /></>,
        pin: <><path d="M12 17v5" /><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" /></>,
        pinOff: <><path d="M12 17v5M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89M2 2l20 20" /><path d="M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11" /></>,
        download: <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />,
        sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></>,
    }

    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export default Icon
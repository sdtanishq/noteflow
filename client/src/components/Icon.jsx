const Icon = ({ name, size = 20 }) => {

    const paths = {
        plusCircle: (
            <>
                <circle cx="12" cy="12" r="10.5" strokeWidth="1.6" />
                <path d="M12 7.5v9M7.5 12h9" strokeWidth="1.6" strokeLinecap="round" />
            </>
        ),
        moon: <><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></>
    }

    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export default Icon
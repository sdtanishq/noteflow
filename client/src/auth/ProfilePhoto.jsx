import { useRef } from "react";
import Icon from "../components/Icon";
import { AuthIcon, AuthLayout, AuthMessage, authSubtitle, authTitle, footerLink, footerRow, submitButton } from "./AuthShared";

export default function ProfilePhoto({ preview, onPick, onRemove, onContinue, onSkip, onBack, loading, error }) {

    const fileRef = useRef(null);

    return (
        <AuthLayout
            heroTitle="Add a profile photo"
            heroDescription="Help people recognize you. You can change it any time later."
            cardBrandGap="mb-4 sm:mb-6"
            onSubmit={onContinue}
        >
            <div>
                <h2 className={authTitle}>Profile photo</h2>
                <p className={authSubtitle}>Choose a picture. It's shrunk automatically.</p>
            </div>

            <AuthMessage error={error} />

            <div className="relative mx-auto mt-5 size-32">
                <button type="button" onClick={() => fileRef.current.click()} aria-label="Choose photo" className="grid size-full place-items-center overflow-hidden rounded-full border-2 border-dashed border-soft-line bg-soft text-brand transition hover:border-brand/50">
                    {preview ? <img src={preview} alt="Profile preview" className="size-full object-cover" draggable="false" /> : <AuthIcon name="user" size={48} />}
                </button>

                {preview && (
                    <button type="button" onClick={onRemove} aria-label="Remove photo" className="absolute right-0 top-0 grid size-8 place-items-center rounded-full bg-card text-brand shadow-md transition hover:bg-soft active:scale-95">
                        <Icon name="x" size={16} />
                    </button>
                )}
            </div>

            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { onPick(e.target.files[0]); e.target.value = ""; }} className="hidden" />

            <button type="button" onClick={() => fileRef.current.click()} className="mx-auto mt-3 block text-sm font-medium text-brand hover:underline">
                {preview ? "Change photo" : "Choose photo"}
            </button>

            <button type="submit" disabled={!preview || loading} className={`${submitButton} mt-5`}>
                {loading ? "Sending code..." : "Continue"}
            </button>

            <p className={`${footerRow} mt-5 sm:mt-6`}>
                <button type="button" onClick={onSkip} disabled={loading} className={footerLink}>Skip for now</button>
                <span>·</span>
                <button type="button" onClick={onBack} disabled={loading} className={footerLink}>Back to sign up</button>
            </p>
        </AuthLayout>
    )
}
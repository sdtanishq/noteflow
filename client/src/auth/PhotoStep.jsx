import { useRef } from "react"
import Icon from "../components/Icon"
import AuthLayout from "./AuthLayout"
import { AuthHeading, AuthIcon, AuthMessage, Footer, FooterLink, SubmitButton } from "./AuthFields"

const PhotoStep = ({ preview, onPick, onRemove, onContinue, onSkip, onBack, loading, error }) => {
    const fileRef = useRef(null)
    const openPicker = () => fileRef.current.click()

    const pickFile = event => {
        onPick(event.target.files[0])
        // Lets the same file be picked again
        event.target.value = ""
    }

    return (
        <AuthLayout title="Add a profile photo" description="Help people recognize you. You can change it any time later." onSubmit={onContinue}>
            <AuthHeading title="Profile photo" subtitle="Choose a picture. It's shrunk automatically." />
            <AuthMessage error={error} />

            <div className="relative mx-auto mt-5 size-32">
                <button type="button" onClick={openPicker} aria-label="Choose photo" className="grid size-full place-items-center overflow-hidden rounded-full border-2 border-dashed border-soft-line bg-soft text-brand transition hover:border-brand/50">
                    {preview
                        ? <img src={preview} alt="Profile preview" className="size-full object-cover" draggable="false" />
                        : <AuthIcon name="user" size={48} />}
                </button>

                {preview && (
                    <button type="button" onClick={onRemove} aria-label="Remove photo" className="absolute right-0 top-0 grid size-8 place-items-center rounded-full bg-card text-brand shadow-md transition hover:bg-soft active:scale-95">
                        <Icon name="x" size={16} />
                    </button>
                )}
            </div>

            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={pickFile} className="hidden" />

            <button type="button" onClick={openPicker} className="mx-auto mt-3 block text-sm font-medium text-brand hover:underline">
                {preview ? "Change photo" : "Choose photo"}
            </button>

            <SubmitButton disabled={!preview || loading} className="mt-5">
                {loading ? "Sending code..." : "Continue"}
            </SubmitButton>

            <Footer className="mt-5 sm:mt-6">
                <FooterLink onClick={onSkip} disabled={loading}>Skip for now</FooterLink>
                <span>·</span>
                <FooterLink onClick={onBack} disabled={loading}>Back to sign up</FooterLink>
            </Footer>
        </AuthLayout>
    )
}

export default PhotoStep
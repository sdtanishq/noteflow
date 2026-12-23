// Turns a note from the backend into what the screen needs
const formatNote = note => {
    const created = new Date(note.createdAt);

    return {
        ...note,
        image: note.imageUrl,
        type: note.imageUrl ? "Image" : "Text",
        date: created.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
        time: created.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
    }
}

export default formatNote
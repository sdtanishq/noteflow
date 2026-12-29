export const rules = [
    { label: "8+ characters", test: value => value.length >= 8 },
    { label: "a small letter", test: value => /[a-z]/.test(value) },
    { label: "a capital letter", test: value => /[A-Z]/.test(value) },
    { label: "a number", test: value => /\d/.test(value) },
    { label: "a symbol like @ # !", test: value => /[^A-Za-z\d\s]/.test(value) }
]

export const isStrong = value => rules.every(rule => rule.test(value))

// Look-alike characters such as O, 0, l and 1 are left out
const groups = ["abcdefghijkmnpqrstuvwxyz", "ABCDEFGHJKLMNPQRSTUVWXYZ", "23456789", "@#$%&*!?"]

const randomBelow = max => crypto.getRandomValues(new Uint32Array(1))[0] % max

const pick = characters => characters[randomBelow(characters.length)]

export const createPassword = () => {
    // One from each group first, so every rule is met
    const characters = groups.map(pick)
    while (characters.length < 14) characters.push(pick(groups.join("")))

    for (let i = characters.length - 1; i > 0; i--) {
        const j = randomBelow(i + 1)
        const moved = characters[i]
        characters[i] = characters[j]
        characters[j] = moved
    }

    return characters.join("")
}
const API_URL = 'http://localhost:3000/api/auth'

async function trimite(cale, email, parola) {
    const raspuns = await fetch(`${API_URL}/${cale}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, parola }),
    })

    const date = await raspuns.json()

    if (!raspuns.ok) {
        throw new Error(date.eroare)
    }

    return date
}

export function inregistrare(email, parola) {
    return trimite('inregistrare', email, parola)
}

export function autentificare(email, parola) {
    return trimite('autentificare', email, parola)
}
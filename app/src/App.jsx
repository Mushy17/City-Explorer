import { useState, useEffect } from 'react'
import {
    getDestinatii,
    postDestinatie,
    patchVizitat,
    stergeDestinatie
} from './api/destinatii.js'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Rezumat from './components/Rezumat.jsx'
import Cautare from './components/Cautare.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import PaginaAutentificare from './components/PaginaAutentificare.jsx'
import BaraCont from './components/BaraCont.jsx'
import {
    citesteSesiune,
    scrieSesiune,
    stergeSesiune
} from './sesiune.js'
import './App.css'

function explica(error) {
    if (error.message.includes('401')) {
        return 'Serverul a refuzat operația: sesiunea nu este valabilă.'
    }

    return `Operația nu a reușit: ${error.message}`
}

export default function App() {
    const [destinatii, setDestinatii] = useState([])
    const [incarcare, setIncarcare] = useState(true)
    const [eroare, setEroare] = useState(null)
    const [seTrimite, setSeTrimite] = useState(false)
    const [cautare, setCautare] = useState('')
    const [sesiune, setSesiune] = useState(citesteSesiune)
    const [eroareOperatie, setEroareOperatie] = useState(null)

    useEffect(() => {
        if (!sesiune) return

        let activa = true

        getDestinatii()
            .then((date) => {
                if (activa) setDestinatii(date)
            })
            .catch((error) => {
                if (activa) setEroare(error.message)
            })
            .finally(() => {
                if (activa) setIncarcare(false)
            })

        return () => {
            activa = false
        }
    }, [sesiune])

    function handleIntrare(token, email) {
        const nouaSesiune = {
            rol: 'utilizator',
            email,
            token
        }

        scrieSesiune(nouaSesiune)
        setEroareOperatie(null)
        setEroare(null)
        setIncarcare(true)
        setSesiune(nouaSesiune)
    }

    function handleVizitator() {
        const nouaSesiune = {
            rol: 'vizitator'
        }

        scrieSesiune(nouaSesiune)
        setEroareOperatie(null)
        setEroare(null)
        setIncarcare(true)
        setSesiune(nouaSesiune)
    }

    function handleIesire() {
        stergeSesiune()
        setSesiune(null)
        setEroareOperatie(null)
        setEroare(null)
        setCautare('')
    }

    async function handleToggle(id) {
        const destinatie = destinatii.find((d) => d.id === id)

        if (!destinatie) return

        try {
            const actualizata = await patchVizitat(
                id,
                !destinatie.vizitat,
                sesiune.token
            )

            setDestinatii((lista) =>
                lista.map((d) => d.id === id ? actualizata : d)
            )

            setEroareOperatie(null)
        } catch (error) {
            setEroareOperatie(explica(error))
        }
    }

    async function handleAdd(destinatie) {
        setSeTrimite(true)

        try {
            const noua = await postDestinatie(
                destinatie,
                sesiune.token
            )

            setDestinatii((lista) => [...lista, noua])
            setEroareOperatie(null)
        } catch (error) {
            setEroareOperatie(explica(error))
        } finally {
            setSeTrimite(false)
        }
    }

    async function handleSterge(id) {
        try {
            await stergeDestinatie(id, sesiune.token)

            setDestinatii((lista) =>
                lista.filter((d) => d.id !== id)
            )

            setEroareOperatie(null)
        } catch (error) {
            setEroareOperatie(explica(error))
        }
    }

    if (!sesiune) {
        return (
            <PaginaAutentificare
                onIntrare={handleIntrare}
                onVizitator={handleVizitator}
            />
        )
    }

    if (incarcare) {
        return <p className="info">Se încarcă destinațiile...</p>
    }

    if (eroare) {
        return <p className="eroare">{eroare}</p>
    }

    const autentificat = sesiune.rol === 'utilizator'

    const destinatiiFiltrate = destinatii.filter((d) =>
        d.oras.toLowerCase().includes(cautare.toLowerCase()) ||
        d.tara.toLowerCase().includes(cautare.toLowerCase())
    )

    return (
        <main>
            <h1>City Explorer</h1>

            <BaraCont
                sesiune={sesiune}
                onIesire={handleIesire}
            />

            <PanouStatistici />

            <Rezumat
                total={destinatii.length}
                nevizitate={getNevizitate(destinatii).length}
                zile={totalZile(destinatii)}
            />

            {autentificat ? (
                <FormularDestinatie
                    onAdd={handleAdd}
                    seTrimite={seTrimite}
                />
            ) : (
                <p className="doar-citire">
                    Pentru a adăuga, marca sau șterge destinații,
                    trebuie să intri în cont.
                </p>
            )}

            {eroareOperatie && (
                <p className="eroare" role="alert">
                    {eroareOperatie}
                </p>
            )}

            <Cautare
                cautare={cautare}
                onCautare={setCautare}
            />

            {destinatiiFiltrate.length === 0 ? (
                <p className="info">
                    Nu există destinații care corespund căutării.
                </p>
            ) : (
                <ListaDestinatii
                    destinatii={destinatiiFiltrate}
                    onToggle={handleToggle}
                    onSterge={handleSterge}
                    autentificat={autentificat}
                />
            )}
        </main>
    )
}
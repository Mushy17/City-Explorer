import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

export default function PanouStatistici() {
    const [prag, setPrag] = useState('3')
    const [tara, setTara] = useState('')
    const [statistici, setStatistici] = useState(null)
    const [incarcare, setIncarcare] = useState(true)
    const [eroare, setEroare] = useState(null)

    useEffect(() => {
        async function incarca() {
            try {
                setIncarcare(true)
                setEroare(null)

                const date = await getStatistici(prag, tara)
                setStatistici(date)
            } catch (err) {
                setEroare(err.message)
            } finally {
                setIncarcare(false)
            }
        }

        incarca()
    }, [prag, tara])

    return (
        <section className="panou">
            <h2>Statistici</h2>

            <label>
                Cel putin{' '}
                <input
                    type="number"
                    value={prag}
                    onChange={(event) => setPrag(event.target.value)}
                />{' '}
                zile
            </label>

            <label>
                Tara{' '}
                <input
                    type="text"
                    value={tara}
                    onChange={(event) => setTara(event.target.value)}
                    placeholder="Toate tarile"
                />
            </label>

            {incarcare && (
                <p className="stare">Se incarca statisticile...</p>
            )}

            {eroare && (
                <p className="stare eroare">
                    Statistici indisponibile: {eroare}
                </p>
            )}

            {!incarcare && !eroare && statistici && (
                <ul>
                    <li>Destinatii: {statistici.destinatii}</li>
                    <li>Total zile: {statistici.zile}</li>
                    <li>Media: {statistici.medie.toFixed(1)} zile</li>
                </ul>
            )}
        </section>
    )
}
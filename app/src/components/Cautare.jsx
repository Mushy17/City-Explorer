export default function Cautare({ valoare, onChange }) {
    return (
        <div className="cautare">
            <input
                type="search"
                placeholder="Cauta dupa oras sau tara"
                value={valoare}
                onChange={(event) => onChange(event.target.value)}
            />
        </div>
    )
}
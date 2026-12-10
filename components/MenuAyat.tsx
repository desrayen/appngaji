/** Tombol ⋮ di tiap ayat. Menunya dibuka oleh AyatAksi lewat data-s dan data-a. */
export default function MenuAyat({ s, a }: { s: number; a: number }) {
  return (
    <button type="button" className="ayat-menu" data-s={s} data-a={a} aria-label={`Menu ayat ${a}`}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle cx="12" cy="5" r="2" fill="currentColor" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        <circle cx="12" cy="19" r="2" fill="currentColor" />
      </svg>
    </button>
  );
}

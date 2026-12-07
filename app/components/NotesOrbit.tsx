"use client";

export type NotesOrbitPerson = {
  id: string; name: string; avatar: string; note: string; own: boolean; online: boolean;
};
type NotesOrbitProps = {
  people: NotesOrbitPerson[];
  onOpenNote: (person: NotesOrbitPerson, index: number) => void;
  onOpenProfile: (person: NotesOrbitPerson) => void;
  ownLabel: string; emptyOwnNoteLabel: string;
};
export default function NotesOrbit({ people, onOpenNote, onOpenProfile, ownLabel, emptyOwnNoteLabel }: NotesOrbitProps) {
  return (
    <div className="messages-notes-orbit" role="group" aria-label="Instants. Deslize horizontalmente para ver as notas dos contatos.">
      {people.map((person, index) => (
        <article className={`note-orbit-person ${person.own ? "own-note" : ""}`} key={person.id}>
          <button type="button" className="note-orbit-card" onClick={() => onOpenNote(person, index)} aria-label={`Visualizar Instant de ${person.name}`}>
            <span className="note-person-avatar">
              <img src={person.avatar} alt="" loading="lazy" />
              {person.own ? <i>＋</i> : person.online ? <i className="note-online-dot" /> : null}
            </span>
            <span className="note-orbit-name">{person.own ? ownLabel : person.name}</span>
            <span className="note-orbit-preview">{person.note || (person.own ? emptyOwnNoteLabel : "Compartilhe uma ideia ✨")}</span>
          </button>
          <button type="button" className="note-orbit-profile-action" onClick={() => onOpenProfile(person)} aria-label={person.own ? "Criar ou editar seu Instant" : `Abrir conversa com ${person.name}`}>
            {person.own ? "Adicionar" : "Conversar"}
          </button>
        </article>
      ))}
    </div>
  );
}

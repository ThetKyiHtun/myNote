import { DatePipe } from '@angular/common';
import { Component, computed, effect, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Note, NOTES } from '../notes';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-notes-list',
  styleUrl: './notes-list.css',
  templateUrl: './notes-list.html',
  host: {
    '(document:click)': 'closeMenuOnOutside($event)',
  },
})
export class NotesList {
  private readonly storageKey = 'myNote.notes';
  notes = signal<Note[]>(this.loadNotes());
  selectedNoteId = signal<number | null>(null);
  editingNoteId = signal<number | null>(null);
  viewingNoteId = signal<number | null>(null);
  isFormOpen = signal(false);
  menuOpenId = signal<number | null>(null);
  shareTarget = signal<Note | null>(null);
  shareStatus = signal('');
  title = '';
  description = '';
  viewingNote = computed(() => {
    const id = this.viewingNoteId();
    return id === null ? null : this.notes().find((note) => note.id === id) ?? null;
  });

  constructor() {
    effect(() => {
      this.saveNotes(this.notes());
    });
  }

  private loadNotes(): Note[] {
    if (typeof localStorage === 'undefined') {
      return [...NOTES];
    }
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw === null) {
        return [...NOTES];
      }
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) {
        return [...NOTES];
      }
      return parsed
        .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
        .map((item) => ({
          id: typeof item['id'] === 'number' ? item['id'] : Date.now(),
          title: typeof item['title'] === 'string' ? item['title'] : '',
          content: typeof item['content'] === 'string' ? item['content'] : '',
          createdAt: this.toDate(item['createdAt']),
          updatedAt: this.toDate(item['updatedAt']),
        }));
    } catch {
      return [...NOTES];
    }
  }

  private saveNotes(notes: Note[]) {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.setItem(this.storageKey, JSON.stringify(notes));
  }

  private toDate(value: unknown): Date | undefined {
    if (typeof value !== 'string' && typeof value !== 'number') {
      return undefined;
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date;
  }

  openCreateForm() {
    this.menuOpenId.set(null);
    this.editingNoteId.set(null);
    this.title = '';
    this.description = '';
    this.isFormOpen.set(true);
  }

  openEditForm(note: Note) {
    this.menuOpenId.set(null);
    this.editingNoteId.set(note.id);
    this.title = note.title;
    this.description = note.content;
    this.isFormOpen.set(true);
  }

  closeForm() {
    this.isFormOpen.set(false);
    this.editingNoteId.set(null);
  }

  openView(note: Note) {
    this.menuOpenId.set(null);
    this.selectedNoteId.set(note.id);
    this.viewingNoteId.set(note.id);
  }

  closeView() {
    this.viewingNoteId.set(null);
  }

  toggleMenu(id: number, event: Event) {
    event.stopPropagation();
    this.menuOpenId.update((current) => (current === id ? null : id));
  }

  closeMenuOnOutside(event: Event) {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.note-menu-container')) {
      this.menuOpenId.set(null);
    }
  }

  saveNote() {
    const title = this.title.trim();
    const description = this.description.trim();
    if (!title) {
      return;
    }

    const now = new Date();
    const editingId = this.editingNoteId();

    if (editingId !== null) {
      this.notes.update((notes) =>
        notes.map((note) =>
          note.id === editingId
            ? { ...note, title, content: description, updatedAt: now }
            : note,
        ),
      );
      this.selectedNoteId.set(editingId);
    } else {
      const note: Note = {
        id: Math.max(...this.notes().map((existing) => existing.id), 0) + 1,
        title,
        content: description,
        createdAt: now,
        updatedAt: now,
      };
      this.notes.update((notes) => [note, ...notes]);
      this.selectedNoteId.set(note.id);
    }

    this.closeForm();
  }

  selectNote(id: number) {
    this.menuOpenId.set(null);
    this.selectedNoteId.set(id);
    this.closeForm();
  }

  deleteNote(id: number) {
    this.menuOpenId.set(null);
    this.notes.update((notes) => notes.filter((note) => note.id !== id));
    if (this.selectedNoteId() === id) {
      this.selectedNoteId.set(null);
    }
    if (this.editingNoteId() === id) {
      this.closeForm();
    }
    if (this.viewingNoteId() === id) {
      this.closeView();
    }
  }

  openShareDialog(note: Note) {
    this.menuOpenId.set(null);
    this.shareTarget.set(note);
    this.shareStatus.set('');
  }

  closeShareDialog() {
    this.shareTarget.set(null);
    this.shareStatus.set('');
  }

  private noteUrl(note: Note) {
    return `${window.location.origin}${window.location.pathname}#note-${note.id}`;
  }

  private async copyText(text: string) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
    document.body.removeChild(textarea);
    return copied;
  }

  async shareToTikTok(note: Note) {
    if (navigator.share) {
      try {
        await navigator.share({ title: note.title, text: `${note.title}\n${note.content}` });
        this.shareStatus.set('Shared to TikTok');
      } catch {
        this.shareStatus.set('Share cancelled');
      }
    } else {
      const copied = await this.copyText(`${note.title}\n${note.content}`);
      this.shareStatus.set(copied ? 'TikTok unavailable, note copied' : 'TikTok unavailable');
    }
  }

  shareToFacebook(note: Note) {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(this.noteUrl(note))}&quote=${encodeURIComponent(`${note.title}\n${note.content}`)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    this.shareStatus.set('Opened Facebook');
  }

  async copyContent(note: Note) {
    const copied = await this.copyText(`${note.title}\n${note.content}`);
    this.shareStatus.set(copied ? 'Content copied' : 'Could not copy content');
  }

  async copyLink(note: Note) {
    const copied = await this.copyText(this.noteUrl(note));
    this.shareStatus.set(copied ? 'Link copied' : 'Could not copy link');
  }

  downloadNote(note: Note) {
    const blob = new Blob([`${note.title}\n\n${note.content}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${note.title.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase() || 'note'}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    this.shareStatus.set('Note downloaded');
  }
}

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Note } from '../notes';
import { NotesList } from './notes-list';

const initialNotes: Note[] = [
  {
    id: 1,
    title: 'Note 1',
    content: 'This is the content of Note 1.',
    createdAt: new Date('2024-01-01T10:00:00'),
    updatedAt: new Date('2024-01-02T12:00:00'),
  },
  {
    id: 2,
    title: 'Note 2',
    content: 'This is the content of Note 2.',
    createdAt: new Date('2024-01-03T10:00:00'),
    updatedAt: new Date('2024-01-04T12:00:00'),
  },
];

describe('NotesList', () => {
  let component: NotesList;
  let fixture: ComponentFixture<NotesList>;

  async function click(selector: string) {
    const button = fixture.nativeElement.querySelector(selector) as HTMLButtonElement;
    button.click();
    await fixture.whenStable();
  }

  async function clickMenuOption(label: string) {
    const option = [...fixture.nativeElement.querySelectorAll('.note-menu button')].find(
      (button) => button.textContent?.trim() === label,
    ) as HTMLButtonElement;
    option.click();
    await fixture.whenStable();
  }

  async function clickShareOption(label: string) {
    const option = [...fixture.nativeElement.querySelectorAll('.share-options button')].find(
      (button) => button.getAttribute('aria-label') === label,
    ) as HTMLButtonElement;
    option.click();
    await fixture.whenStable();
  }

  async function openShareDialog() {
    await click('.menu-button');
    await clickMenuOption('Share');
  }

  async function type(selector: string, value: string) {
    const field = fixture.nativeElement.querySelector(selector) as
      | HTMLInputElement
      | HTMLTextAreaElement;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotesList],
    }).compileComponents();

    fixture = TestBed.createComponent(NotesList);
    component = fixture.componentInstance;
    component.notes.set(initialNotes.map((note) => ({ ...note })));
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open a form and add a note with title and description', async () => {
    await click('.add-note');
    expect(fixture.nativeElement.querySelector('.note-form')).toBeTruthy();

    await type('input[name="title"]', 'Groceries');
    await type('textarea[name="description"]', 'Milk and bread');
    await click('.save-button');

    expect(component.notes().length).toBe(3);
    expect(component.notes()[0].title).toBe('Groceries');
    expect(component.notes()[0].content).toBe('Milk and bread');
    const cards = fixture.nativeElement.querySelectorAll('.note-card');
    expect(cards.length).toBe(3);
    expect(cards[0].textContent).toContain('Groceries');
    expect(cards[0].textContent).toContain('Milk and bread');
  });

  it('should show each note only once on the page', async () => {
    await click('.note-card');

    const cards = [...fixture.nativeElement.querySelectorAll('.note-card')] as HTMLElement[];
    expect(cards.length).toBe(2);
    expect(cards.filter((card) => card.textContent?.includes('Note 1')).length).toBe(1);
    expect(cards[0].textContent).toContain('This is the content of Note 1.');
  });

  it('should show the note date at the top-right and center the title', () => {
    const cards = fixture.nativeElement.querySelectorAll('.note-card') as NodeListOf<HTMLElement>;
    expect(cards[0].querySelector('.note-date')?.textContent?.trim()).toBe('Jan 2, 2024, 12:00 PM');
    expect(cards[1].querySelector('.note-date')?.textContent?.trim()).toBe('Jan 4, 2024, 12:00 PM');
    const date = cards[0].querySelector('.note-date') as HTMLElement;
    const title = cards[0].querySelector('.note-title') as HTMLElement;
    expect(cards[0].firstElementChild).toBe(date);
    expect(getComputedStyle(date).alignSelf).toBe('flex-end');
    expect(getComputedStyle(title).textAlign).toBe('center');
  });

  it('should size the panel and each note box to half of the page', () => {
    const page = fixture.nativeElement.querySelector('.notes-page') as HTMLElement;
    const notes = fixture.nativeElement.querySelector('.notes') as HTMLElement;
    const item = fixture.nativeElement.querySelector('.note-item') as HTMLElement;
    const card = fixture.nativeElement.querySelector('.note-card') as HTMLElement;
    expect(parseFloat(getComputedStyle(page).width)).toBe(window.innerWidth / 2);
    expect(parseFloat(getComputedStyle(item).width)).toBe(window.innerWidth / 2);
    expect(getComputedStyle(card).width).toBe('100%');
    expect(getComputedStyle(notes).display).toBe('flex');
    expect(document.head.textContent).toMatch(/@media \(max-width: 480px\)/);
  });

  it('should open an edit, share and delete menu from the bottom-right corner', async () => {
    const items = fixture.nativeElement.querySelectorAll('.note-item') as NodeListOf<HTMLElement>;
    expect(items.length).toBe(2);
    expect(fixture.nativeElement.querySelector('.note-menu')).toBeNull();

    for (const item of items) {
      expect(item.querySelector('.menu-button')).toBeTruthy();
      const container = item.querySelector('.note-menu-container') as HTMLElement;
      expect(getComputedStyle(container).bottom).toBe('12px');
      expect(getComputedStyle(container).right).toBe('12px');
    }

    await click('.menu-button');
    const menu = fixture.nativeElement.querySelector('.note-menu');
    expect(menu).toBeTruthy();
    const options = [...menu.querySelectorAll('button')].map((button) => button.textContent?.trim());
    expect(options).toEqual(['Share', 'Edit', 'Delete']);
    expect(menu.querySelectorAll('button svg.icon').length).toBe(3);

    document.body.click();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.note-menu')).toBeNull();
  });

  it('should edit a note from the menu', async () => {
    await click('.menu-button');
    await clickMenuOption('Edit');

    await type('input[name="title"]', 'Updated Note');
    await type('textarea[name="description"]', 'Updated description');
    await click('.save-button');

    expect(component.notes().length).toBe(2);
    expect(component.notes()[0].title).toBe('Updated Note');
    expect(component.notes()[0].content).toBe('Updated description');
    expect(component.notes()[0].updatedAt?.getTime()).toBeGreaterThan(
      initialNotes[0].updatedAt!.getTime(),
    );
    const displayedDate = fixture.nativeElement.querySelector('.note-date')?.textContent?.trim();
    expect(displayedDate).not.toBe('Jan 2, 2024, 12:00 PM');
    expect(displayedDate).toContain(String(new Date().getFullYear()));
    expect(fixture.nativeElement.querySelector('.note-card').textContent).toContain(
      'Updated description',
    );
  });

  it('should open a share dialog with all sharing options', async () => {
    await openShareDialog();

    const dialog = fixture.nativeElement.querySelector('.share-dialog');
    expect(dialog).toBeTruthy();
    expect(dialog.querySelector('h2')?.textContent?.trim()).toBe('Share');
    expect(getComputedStyle(dialog.querySelector('.share-options')).flexDirection).toBe('row');
    expect(dialog.querySelector('.share-close svg.icon')).toBeTruthy();
    const options = [...dialog.querySelectorAll('.share-options button')].map((button) =>
      button.getAttribute('aria-label'),
    );
    expect(options).toEqual([
      'TikTok',
      'Facebook',
      'Copy Content',
      'Copy Link',
      'Download',
    ]);
    expect(dialog.querySelectorAll('.share-options button svg.icon').length).toBe(5);
    expect(dialog.querySelector('.icon-tiktok')).toBeTruthy();
    expect(dialog.querySelector('.icon-facebook')).toBeTruthy();

    await click('.share-close');
    expect(fixture.nativeElement.querySelector('.share-dialog')).toBeNull();
  });

  it('should share to TikTok via Web Share', async () => {
    const calls: unknown[] = [];
    Object.defineProperty(navigator, 'share', {
      value: (data: unknown) => {
        calls.push(data);
        return Promise.resolve();
      },
      configurable: true,
    });

    await openShareDialog();
    await clickShareOption('TikTok');

    expect(calls).toEqual([
      {
        title: 'Note 1',
        text: 'Note 1\nThis is the content of Note 1.',
      },
    ]);
    delete (navigator as { share?: unknown }).share;
  });

  it('should share to Facebook', async () => {
    const opened: string[] = [];
    Object.defineProperty(window, 'open', {
      value: (url: string) => {
        opened.push(url);
        return null;
      },
      configurable: true,
    });

    await openShareDialog();
    await clickShareOption('Facebook');

    expect(opened.length).toBe(1);
    expect(opened[0]).toContain('https://www.facebook.com/sharer/sharer.php?u=');
    expect(opened[0]).toContain(encodeURIComponent('#note-1'));
    expect(opened[0]).toContain(encodeURIComponent('Note 1'));
    delete (window as { open?: unknown }).open;
  });

  it('should copy note content and link', async () => {
    const copied: string[] = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text: string) => {
          copied.push(text);
          return Promise.resolve();
        },
      },
      configurable: true,
    });

    await openShareDialog();
    await clickShareOption('Copy Content');
    await clickShareOption('Copy Link');

    expect(copied[0]).toBe('Note 1\nThis is the content of Note 1.');
    expect(copied[1]).toBe(`${window.location.origin}${window.location.pathname}#note-1`);
    delete (navigator as { clipboard?: unknown }).clipboard;
  });

  it('should download the note as a text file', async () => {
    const blobs: Blob[] = [];
    let downloadName = '';
    const originalClick = HTMLAnchorElement.prototype.click;
    Object.defineProperty(URL, 'createObjectURL', {
      value: (blob: Blob) => {
        blobs.push(blob);
        return 'blob:test';
      },
      configurable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: () => {},
      configurable: true,
    });
    HTMLAnchorElement.prototype.click = function () {
      downloadName = this.download;
    };

    await openShareDialog();
    await clickShareOption('Download');

    expect(downloadName).toBe('note-1.txt');
    expect(blobs.length).toBe(1);
    expect(await blobs[0].text()).toBe('Note 1\n\nThis is the content of Note 1.');
    HTMLAnchorElement.prototype.click = originalClick;
    delete (URL as { createObjectURL?: unknown }).createObjectURL;
    delete (URL as { revokeObjectURL?: unknown }).revokeObjectURL;
  });

  it('should delete a note from the menu', async () => {
    await click('.note-card');
    await click('.menu-button');
    await clickMenuOption('Delete');

    const cards = [...fixture.nativeElement.querySelectorAll('.note-card')] as HTMLElement[];
    expect(component.notes().length).toBe(1);
    expect(cards.length).toBe(1);
    expect(cards.some((card) => card.textContent?.includes('Note 1'))).toBe(false);
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders the shell with skip link, navigation and main landmark', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('a[href="#main"]')?.textContent).toContain('Skip to content');
    expect(el.querySelectorAll('nav[aria-label="Main"]').length).toBeGreaterThan(0);
    expect(el.querySelector('main#main')).not.toBeNull();
  });

  it('toggles the theme from the header', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[aria-label^="Switch to"]',
    )!;
    const before = document.documentElement.classList.contains('dark');
    button.click();
    await fixture.whenStable();
    expect(document.documentElement.classList.contains('dark')).toBe(!before);
  });
});

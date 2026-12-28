import { TestBed } from '@angular/core/testing';
import { App } from '../app';
import { Galton, RANDOM } from './galton';

describe('landing page', () => {
  it('shows all three labs', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    for (const id of ['pythagoras', 'unit-circle', 'galton']) {
      expect(page.querySelector(`#${id}`)).not.toBeNull();
    }
  });
});

describe('Galton board', () => {
  it('counts balls and clears them when the board changes', async () => {
    // Reduced motion lands balls immediately.
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    TestBed.configureTestingModule({ providers: [{ provide: RANDOM, useValue: () => 0 }] });
    const fixture = TestBed.createComponent(Galton);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const button = (label: string) =>
      [...page.querySelectorAll('button')].find((b) => b.textContent?.trim() === label)!;

    button('Drop 100').click();
    await fixture.whenStable();
    expect(page.querySelector('.readout strong')?.textContent).toBe('100');
    expect([...page.querySelectorAll('svg text')].at(-1)?.textContent?.trim()).toBe('100');

    button('Reset').click();
    await fixture.whenStable();
    expect(page.querySelector('.readout strong')?.textContent).toBe('0');
    vi.unstubAllGlobals();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PromptsLibrary } from './prompts-library';

describe('PromptsLibrary', () => {
  let component: PromptsLibrary;
  let fixture: ComponentFixture<PromptsLibrary>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PromptsLibrary]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PromptsLibrary);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

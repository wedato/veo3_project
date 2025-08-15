import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IdeasTracker } from './ideas-tracker';

describe('IdeasTracker', () => {
  let component: IdeasTracker;
  let fixture: ComponentFixture<IdeasTracker>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IdeasTracker]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IdeasTracker);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

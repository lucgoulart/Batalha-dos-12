import { ComponentFixture, TestBed } from '@angular/core/testing';

import { F12NewsComponent } from './f12-news.component';

describe('F12NewsComponent', () => {
  let component: F12NewsComponent;
  let fixture: ComponentFixture<F12NewsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ F12NewsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(F12NewsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

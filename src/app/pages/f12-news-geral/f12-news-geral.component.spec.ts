import { ComponentFixture, TestBed } from '@angular/core/testing';

import { F12NewsGeralComponent } from './f12-news-geral.component';

describe('F12NewsGeralComponent', () => {
  let component: F12NewsGeralComponent;
  let fixture: ComponentFixture<F12NewsGeralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ F12NewsGeralComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(F12NewsGeralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

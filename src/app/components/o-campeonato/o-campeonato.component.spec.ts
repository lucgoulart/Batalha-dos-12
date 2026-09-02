import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OCampeonatoComponent } from './o-campeonato.component';

describe('OCampeonatoComponent', () => {
  let component: OCampeonatoComponent;
  let fixture: ComponentFixture<OCampeonatoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OCampeonatoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OCampeonatoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

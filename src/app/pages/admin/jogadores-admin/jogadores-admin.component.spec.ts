import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JogadoresAdminComponent } from './jogadores-admin.component';

describe('JogadoresAdminComponent', () => {
  let component: JogadoresAdminComponent;
  let fixture: ComponentFixture<JogadoresAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JogadoresAdminComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JogadoresAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
